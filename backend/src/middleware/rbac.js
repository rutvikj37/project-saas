const AppError = require('../utils/AppError');

function requireRole(...allowedRoleTypes) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }
    if (!allowedRoleTypes.includes(req.user.roleType)) {
      return next(new AppError('Access denied for your role', 403, 'FORBIDDEN'));
    }
    return next();
  };
}

function requirePermission(...requiredPerms) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }
    if (req.user.roleType !== 'ADMIN') {
      return next(new AppError('Admin access required', 403, 'FORBIDDEN'));
    }
    if (req.user.roles.includes('SUPER_ADMIN')) {
      return next();
    }
    const hasAll = requiredPerms.every((perm) => req.user.permissions.includes(perm));
    if (!hasAll) {
      return next(new AppError(`Missing required permission: ${requiredPerms.join(', ')}`, 403, 'INSUFFICIENT_PERMISSIONS'));
    }
    return next();
  };
}

module.exports = { requireRole, requirePermission };
