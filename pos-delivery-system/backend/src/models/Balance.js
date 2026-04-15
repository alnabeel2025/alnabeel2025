const sequelize = require('../config/database');

const Balance = sequelize.define('Balance', {
  id: {
    type: sequelize.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  type: {
    type: sequelize.DataTypes.ENUM('POS', 'DELIVERY'),
    allowNull: false
  },
  userId: {
    type: sequelize.DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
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
  posId: {
    type: sequelize.DataTypes.INTEGER,
    field: 'pos_id',
    references: {
      model: 'pos_terminals',
      key: 'id'
    }
  },
  driverId: {
    type: sequelize.DataTypes.INTEGER,
    field: 'driver_id',
    references: {
      model: 'drivers',
      key: 'id'
    }
  },
  balanceNumber: {
    type: sequelize.DataTypes.STRING(50),
    allowNull: false,
    field: 'balance_number'
  },
  sequenceNumber: {
    type: sequelize.DataTypes.STRING(50),
    field: 'sequence_number'
  },
  balanceDate: {
    type: sequelize.DataTypes.DATEONLY,
    allowNull: false,
    field: 'balance_date'
  },
  madaAmount: {
    type: sequelize.DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    field: 'mada_amount'
  },
  visaAmount: {
    type: sequelize.DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    field: 'visa_amount'
  },
  masterAmount: {
    type: sequelize.DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    field: 'master_amount'
  },
  gccNetworkAmount: {
    type: sequelize.DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    field: 'gcc_network_amount'
  },
  cashAmount: {
    type: sequelize.DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    field: 'cash_amount'
  },
  totalAmount: {
    type: sequelize.DataTypes.DECIMAL(15, 2),
    field: 'total_amount'
  },
  notes: {
    type: sequelize.DataTypes.TEXT
  },
  status: {
    type: sequelize.DataTypes.ENUM('pending', 'verified', 'rejected'),
    defaultValue: 'pending'
  },
  verifiedBy: {
    type: sequelize.DataTypes.INTEGER,
    field: 'verified_by',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  verifiedAt: {
    type: sequelize.DataTypes.DATE,
    field: 'verified_at'
  }
}, {
  tableName: 'balances',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Balance;
