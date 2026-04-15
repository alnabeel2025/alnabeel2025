const sequelize = require('../config/database');

const Branch = sequelize.define('Branch', {
  id: {
    type: sequelize.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  branchName: {
    type: sequelize.DataTypes.STRING(100),
    allowNull: false,
    field: 'branch_name'
  },
  branchCode: {
    type: sequelize.DataTypes.STRING(20),
    unique: true,
    field: 'branch_code'
  },
  address: {
    type: sequelize.DataTypes.TEXT
  },
  phone: {
    type: sequelize.DataTypes.STRING(20)
  },
  email: {
    type: sequelize.DataTypes.STRING(100)
  },
  isActive: {
    type: sequelize.DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'branches',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Branch;
