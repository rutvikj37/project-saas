const logger = require('../config/logger');
const env = require('../config/env');

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || null;

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    code = err.name === 'SequelizeUniqueConstraintError' ? 'DUPLICATE_ENTRY' : 'VALIDATION_ERROR';
    details = (err.errors || []).map((e) => ({ path: e.path, message: e.message }));
    message = details[0]?.message || 'Database validation error';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    code = 'UPLOAD_ERROR';
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Uploaded file exceeds maximum allowed size' : err.message;
  }

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${message}`, { stack: err.stack });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -> ${statusCode} ${code}: ${message}`);
  }

  const payload = {
    success: false,
    code,
    message,
  };
  if (details) payload.details = details;
  if (!env.isProd && statusCode >= 500) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
}

module.exports = errorHandler;
