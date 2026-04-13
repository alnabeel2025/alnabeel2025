const sequelize = require('../config/database');

const Driver = sequelize.define('Driver', {
  id: {
    type: sequelize.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  branchId: {
    type: sequelize.DataTypes.INTEGER,
    allowNull: false,
    field: 'branch_id',
    references: {
      model: 'branches',
      key: 'id'
    }
  },
  name: {
    type: sequelize.DataTypes.STRING(100),
    allowNull: false
  },
  employeeCode: {
    type: sequelize.DataTypes.STRING(50),
    field: 'employee_code'
  },
  phone: {
    type: sequelize.DataTypes.STRING(20)
  },
  licenseNumber: {
    type: sequelize.DataTypes.STRING(50),
    field: 'license_number'
  },
  isActive: {
    type: sequelize.DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'drivers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Driver;
