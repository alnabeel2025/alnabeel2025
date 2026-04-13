const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: sequelize.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: sequelize.DataTypes.STRING(100),
    allowNull: false
  },
  username: {
    type: sequelize.DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  passwordHash: {
    type: sequelize.DataTypes.STRING(255),
    allowNull: false,
    field: 'password_hash'
  },
  email: {
    type: sequelize.DataTypes.STRING(100)
  },
  phone: {
    type: sequelize.DataTypes.STRING(20)
  },
  role: {
    type: sequelize.DataTypes.ENUM('admin', 'pos_user', 'delivery_user'),
    allowNull: false
  },
  branchId: {
    type: sequelize.DataTypes.INTEGER,
    field: 'branch_id',
    references: {
      model: 'branches',
      key: 'id'
    }
  },
  isActive: {
    type: sequelize.DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  lastLogin: {
    type: sequelize.DataTypes.DATE,
    field: 'last_login'
  }
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// تشفير كلمة المرور قبل الحفظ
User.beforeCreate(async (user) => {
  if (user.passwordHash) {
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
  }
});

User.beforeUpdate(async (user) => {
  if (user.changed('passwordHash')) {
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
  }
});

// مقارنة كلمة المرور
User.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

module.exports = User;
