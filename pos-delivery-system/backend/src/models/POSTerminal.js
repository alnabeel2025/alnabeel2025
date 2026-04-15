const sequelize = require('../config/database');

const POSTerminal = sequelize.define('POSTerminal', {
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
  posNumber: {
    type: sequelize.DataTypes.STRING(50),
    allowNull: false,
    field: 'pos_number'
  },
  posName: {
    type: sequelize.DataTypes.STRING(100),
    field: 'pos_name'
  },
  isActive: {
    type: sequelize.DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'pos_terminals',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = POSTerminal;
