const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { sequelize, User, StudentProfile, Role, UserRole, RefreshToken, UserNotificationPreference, Wishlist, Cart } = require('../models');
const { loadUserContext } = require('../middleware/auth');
const { sendEmail } = require('../config/mailer');
const { recordAudit } = require('../middleware/auditLog');

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function parseExpiryToMs(exp) {
  const match = String(exp).match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const val = Number(match[1]);
  const unit = match[2];
  const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit];
  return val * mult;
}

function generateTokens(user) {
  const jti = uuidv4();
  const accessToken = jwt.sign(
    { sub: user.id, uuid: user.uuid, roleType: user.roleType },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessExpiresIn }
  );
  const refreshToken = jwt.sign(
    { sub: user.id, jti },
    env.jwt.refreshSecret,
    { expiresIn: env.jwt.refreshExpiresIn }
  );
  return { accessToken, refreshToken, jti };
}

async function registerStudent(payload, req) {
  const existing = await User.findOne({ where: { email: payload.email } });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const verificationToken = crypto.randomBytes(32).toString('hex');

  const createdUser = await sequelize.transaction(async (t) => {
    const user = await User.create(
      {
        uuid: uuidv4(),
        fullName: payload.fullName,
        email: payload.email,
        mobile: payload.mobile,
        passwordHash,
        roleType: 'STUDENT',
        status: 'ACTIVE',
        emailVerified: false,
        emailVerificationToken: hashToken(verificationToken),
        emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
      { transaction: t }
    );

    await StudentProfile.create(
      {
        userId: user.id,
        collegeName: payload.collegeName,
        course: payload.course,
        academicYear: payload.academicYear,
        city: payload.city || null,
        state: payload.state || 'Gujarat',
      },
      { transaction: t }
    );

    const studentRole = await Role.findOne({ where: { name: 'STUDENT' }, transaction: t });
    if (studentRole) {
      await UserRole.create({ userId: user.id, roleId: studentRole.id }, { transaction: t });
    }

    await UserNotificationPreference.create({ userId: user.id }, { transaction: t });
    await Wishlist.create({ userId: user.id }, { transaction: t });
    await Cart.create({ userId: user.id }, { transaction: t });

    return user;
  });

  const verifyUrl = `${env.appUrl}/verify-email?token=${verificationToken}`;
  await sendEmail({
    to: createdUser.email,
    subject: 'Verify your TechX ProjectHub email',
    text: `Hello ${createdUser.fullName}, verify your email using this link: ${verifyUrl}`,
    html: `<p>Hello <strong>${createdUser.fullName}</strong>,</p><p>Welcome to TechX ProjectHub. Please verify your email: <a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });

  const { accessToken, refreshToken, jti } = generateTokens(createdUser);
  await RefreshToken.create({
    userId: createdUser.id,
    tokenHash: hashToken(refreshToken),
    jti,
    ipAddress: req?.ip || null,
    userAgent: req?.headers?.['user-agent']?.slice(0, 480) || null,
    expiresAt: new Date(Date.now() + parseExpiryToMs(env.jwt.refreshExpiresIn)),
  });

  await recordAudit({ actorId: createdUser.id, action: 'STUDENT_REGISTERED', entityType: 'User', entityId: createdUser.id, req });

  const userContext = await loadUserContext(createdUser.id);
  return { user: userContext, accessToken, refreshToken, verificationPreviewUrl: env.isProd ? undefined : verifyUrl };
}

async function login({ email, password }, req) {
  const user = await User.scope('withSecrets').findOne({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (user.status === 'SUSPENDED') {
    throw new AppError('Your account has been suspended. Please contact support.', 403, 'ACCOUNT_SUSPENDED');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError('Account temporarily locked due to multiple failed login attempts. Try again later.', 429, 'ACCOUNT_LOCKED');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const attempts = user.failedLoginAttempts + 1;
    const lock = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await user.update({ failedLoginAttempts: attempts, lockedUntil: lock });
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  await user.update({
    failedLoginAttempts: 0,
    lockedUntil: null,
    lastLoginAt: new Date(),
  });

  const { accessToken, refreshToken, jti } = generateTokens(user);
  await RefreshToken.create({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    jti,
    ipAddress: req?.ip || null,
    userAgent: req?.headers?.['user-agent']?.slice(0, 480) || null,
    expiresAt: new Date(Date.now() + parseExpiryToMs(env.jwt.refreshExpiresIn)),
  });

  await recordAudit({ actorId: user.id, action: 'USER_LOGIN', entityType: 'User', entityId: user.id, req });

  const userContext = await loadUserContext(user.id);
  return { user: userContext, accessToken, refreshToken };
}

async function rotateRefreshToken(rawRefreshToken, req) {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token required', 401, 'REFRESH_TOKEN_REQUIRED');
  }
  let decoded;
  try {
    decoded = jwt.verify(rawRefreshToken, env.jwt.refreshSecret);
  } catch (_) {
    throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const existing = await RefreshToken.findOne({ where: { tokenHash } });
  if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
    if (existing && existing.revokedAt) {
      // Possible token reuse: revoke all user tokens for safety
      await RefreshToken.update({ revokedAt: new Date() }, { where: { userId: existing.userId, revokedAt: null } });
    }
    throw new AppError('Refresh token revoked or expired', 401, 'REFRESH_REVOKED');
  }

  const user = await User.findByPk(decoded.sub);
  if (!user || user.status === 'SUSPENDED') {
    throw new AppError('Account inactive', 401, 'ACCOUNT_INACTIVE');
  }

  const { accessToken, refreshToken: newRefreshToken, jti: newJti } = generateTokens(user);
  await existing.update({ revokedAt: new Date(), replacedByJti: newJti });
  await RefreshToken.create({
    userId: user.id,
    tokenHash: hashToken(newRefreshToken),
    jti: newJti,
    ipAddress: req?.ip || null,
    userAgent: req?.headers?.['user-agent']?.slice(0, 480) || null,
    expiresAt: new Date(Date.now() + parseExpiryToMs(env.jwt.refreshExpiresIn)),
  });

  const userContext = await loadUserContext(user.id);
  return { user: userContext, accessToken, refreshToken: newRefreshToken };
}

async function logout(rawRefreshToken) {
  if (!rawRefreshToken) return;
  await RefreshToken.update({ revokedAt: new Date() }, { where: { tokenHash: hashToken(rawRefreshToken), revokedAt: null } });
}

async function forgotPassword(email) {
  const user = await User.scope('withSecrets').findOne({ where: { email } });
  if (!user) {
    return { sent: true };
  }
  const rawToken = crypto.randomBytes(32).toString('hex');
  await user.update({
    passwordResetToken: hashToken(rawToken),
    passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });
  const resetUrl = `${env.appUrl}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your TechX ProjectHub password',
    text: `Reset your password here (valid for 1 hour): ${resetUrl}`,
    html: `<p>Click the link below to reset your password (valid for 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  });
  return { sent: true, resetPreviewUrl: env.isProd ? undefined : resetUrl };
}

async function resetPassword({ token, password }) {
  const user = await User.scope('withSecrets').findOne({
    where: { passwordResetToken: hashToken(token) },
  });
  if (!user || !user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) {
    throw new AppError('Reset token is invalid or has expired', 400, 'INVALID_RESET_TOKEN');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await user.update({
    passwordHash,
    passwordResetToken: null,
    passwordResetExpiresAt: null,
    failedLoginAttempts: 0,
    lockedUntil: null,
  });
  await RefreshToken.update({ revokedAt: new Date() }, { where: { userId: user.id, revokedAt: null } });
  return { reset: true };
}

async function verifyEmail(token) {
  const user = await User.scope('withSecrets').findOne({
    where: { emailVerificationToken: hashToken(token) },
  });
  if (!user || !user.emailVerificationExpiresAt || user.emailVerificationExpiresAt < new Date()) {
    throw new AppError('Verification token is invalid or expired', 400, 'INVALID_VERIFICATION_TOKEN');
  }
  await user.update({
    emailVerified: true,
    emailVerificationToken: null,
    emailVerificationExpiresAt: null,
  });
  return { verified: true };
}

module.exports = {
  registerStudent,
  login,
  rotateRefreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
};
