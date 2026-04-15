const sequelize = require('../config/database');

const Branch = require('./Branch');
const User = require('./User');
const POSTerminal = require('./POSTerminal');
const Driver = require('./Driver');
const Balance = require('./Balance');
const AuditLog = require('./AuditLog');

// تعريف العلاقات بين الجداول

// الفرع يحتوي على العديد من المستخدمين
Branch.hasMany(User, { foreignKey: 'branchId', as: 'users' });
User.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

// الفرع يحتوي على العديد من نقاط البيع
Branch.hasMany(POSTerminal, { foreignKey: 'branchId', as: 'posTerminals' });
POSTerminal.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

// الفرع يحتوي على العديد من السائقين
Branch.hasMany(Driver, { foreignKey: 'branchId', as: 'drivers' });
Driver.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

// المستخدم لديه العديد من الموازنات
User.hasMany(Balance, { foreignKey: 'userId', as: 'balances' });
Balance.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// الفرع لديه العديد من الموازنات
Branch.hasMany(Balance, { foreignKey: 'branchId', as: 'balances' });
Balance.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

// نقطة البيع لديها العديد من الموازنات
POSTerminal.hasMany(Balance, { foreignKey: 'posId', as: 'balances' });
Balance.belongsTo(POSTerminal, { foreignKey: 'posId', as: 'posTerminal' });

// السائق لديه العديد من الموازنات
Driver.hasMany(Balance, { foreignKey: 'driverId', as: 'balances' });
Balance.belongsTo(Driver, { foreignKey: 'driverId', as: 'driver' });

// المستخدم الذي قام بالتحقق من الموازنة
User.hasMany(Balance, { foreignKey: 'verifiedBy', as: 'verifiedBalances' });
Balance.belongsTo(User, { foreignKey: 'verifiedBy', as: 'verifier' });

// سجل التعديلات
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  sequelize,
  Branch,
  User,
  POSTerminal,
  Driver,
  Balance,
  AuditLog
};
