const env = require('../config/env');
const authService = require('../services/authService');
const { sendSuccess, asyncHandler } = require('../utils/response');

const REFRESH_COOKIE_NAME = 'txph_refresh_token';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.cookies.secure,
    sameSite: env.cookies.sameSite,
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

const register = asyncHandler(async (req, res) => {
  const result = await authService.registerStudent(req.body, req);
  setRefreshCookie(res, result.refreshToken);
  return sendSuccess(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      verificationPreviewUrl: result.verificationPreviewUrl,
    },
    'Registration successful',
    201
  );
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, req);
  setRefreshCookie(res, result.refreshToken);
  return sendSuccess(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
    },
    'Login successful'
  );
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  const result = await authService.rotateRefreshToken(token, req);
  setRefreshCookie(res, result.refreshToken);
  return sendSuccess(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
    },
    'Token refreshed'
  );
});

const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  await authService.logout(token);
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
  return sendSuccess(res, { loggedOut: true }, 'Logged out successfully');
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  return sendSuccess(res, result, 'If an account exists with that email, a password reset link has been sent.');
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  return sendSuccess(res, result, 'Password has been reset successfully');
});

const verifyEmail = asyncHandler(async (req, res) => {
  const result = await authService.verifyEmail(req.body.token);
  return sendSuccess(res, result, 'Email verified successfully');
});

const me = asyncHandler(async (req, res) => {
  return sendSuccess(res, req.user, 'Current user context fetched');
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  me,
};
