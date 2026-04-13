const sequelize = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: sequelize.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: sequelize.DataTypes.INTEGER,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  actionType: {
    type: sequelize.DataTypes.ENUM('CREATE', 'UPDATE', 'DELETE', 'VERIFY', 'REJECT'),
    allowNull: false,
    field: 'action_type'
  },
  tableName: {
    type: sequelize.DataTypes.STRING(50),
    allowNull: false,
    field: 'table_name'
  },
  recordId: {
    type: sequelize.DataTypes.INTEGER,
    allowNull: false,
    field: 'record_id'
  },
  oldValues: {
    type: sequelize.DataTypes.JSON,
    field: 'old_values'
  },
  newValues: {
    type: sequelize.DataTypes.JSON,
    field: 'new_values'
  },
  ipAddress: {
    type: sequelize.DataTypes.STRING(45),
    field: 'ip_address'
  },
  userAgent: {
    type: sequelize.DataTypes.TEXT,
    field: 'user_agent'
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = AuditLog;
