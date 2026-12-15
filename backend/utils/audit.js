const AuditLog = require('../models/AuditLog');

// Fire-and-forget audit trail entry. Never throws into the request flow.
exports.logAudit = async ({ req, user, action, entity, entityId, details, email, success = true }) => {
  try {
    await AuditLog.create({
      user: user?._id || user?.id,
      userName: user?.name,
      email: email || user?.email,
      role: user?.role,
      action,
      entity,
      entityId: entityId ? String(entityId) : undefined,
      details,
      success,
      ip: req?.ip,
      userAgent: req?.headers?.['user-agent']?.slice(0, 200),
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};
