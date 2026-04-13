const AuditLog = require('../models/AuditLog');

const createAuditLog = async (userId, actionType, tableName, recordId, oldValues = null, newValues = null, req = null) => {
  try {
    await AuditLog.create({
      userId,
      actionType,
      tableName,
      recordId,
      oldValues,
      newValues,
      ipAddress: req?.ip || null,
      userAgent: req?.get('user-agent') || null
    });
  } catch (error) {
    console.error('Audit Log Error:', error);
  }
};

module.exports = {
  createAuditLog
};
