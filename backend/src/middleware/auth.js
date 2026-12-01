const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { User, Role, Permission, StudentProfile, AdminProfile } = require('../models');

async function loadUserContext(userId) {
  const user = await User.findByPk(userId, {
    include: [
      {
        model: Role,
        as: 'roles',
        include: [{ model: Permission, as: 'permissions', attributes: ['code'] }],
      },
      { model: StudentProfile, as: 'studentProfile' },
      { model: AdminProfile, as: 'adminProfile' },
    ],
  });
  if (!user || user.status === 'SUSPENDED') {
    return null;
  }
  const roleNames = (user.roles || []).map((r) => r.name);
  const permissionCodes = new Set();
  for (const r of user.roles || []) {
    for (const p of r.permissions || []) {
      permissionCodes.add(p.code);
    }
  }
  return {
    id: user.id,
    uuid: user.uuid,
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile,
    roleType: user.roleType,
    status: user.status,
    emailVerified: user.emailVerified,
    roles: roleNames,
    permissions: Array.from(permissionCodes),
    studentProfile: user.studentProfile,
    adminProfile: user.adminProfile,
  };
}

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }
    const decoded = jwt.verify(token, env.jwt.accessSecret);
    const userCtx = await loadUserContext(decoded.sub);
    if (!userCtx) {
      return next(new AppError('Account inactive or not found', 401, 'ACCOUNT_INACTIVE'));
    }
    req.user = userCtx;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Access token expired', 401, 'TOKEN_EXPIRED'));
    }
    return next(new AppError('Invalid access token', 401, 'INVALID_TOKEN'));
  }
}

async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) return next();
    const decoded = jwt.verify(token, env.jwt.accessSecret);
    const userCtx = await loadUserContext(decoded.sub);
    if (userCtx) req.user = userCtx;
  } catch (_) {
    // Ignore invalid optional token
  }
  return next();
}

module.exports = { authenticate, optionalAuth, loadUserContext };
