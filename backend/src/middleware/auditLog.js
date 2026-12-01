const { AuditLog } = require('../models');
const logger = require('../config/logger');

async function recordAudit({ actorId = null, action, entityType, entityId = null, metadata = null, req = null }) {
  try {
    await AuditLog.create({
      actorId,
      action,
      entityType,
      entityId: entityId ? String(entityId) : null,
      metadata,
      ipAddress: req ? req.ip : null,
      userAgent: req ? String(req.headers['user-agent'] || '').slice(0, 480) : null,
    });
  } catch (err) {
    logger.warn(`Failed to write audit log: ${err.message}`);
  }
}

module.exports = { recordAudit };
