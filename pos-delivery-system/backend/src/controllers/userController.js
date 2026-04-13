const { User, Branch } = require('../models');
const { createAuditLog } = require('../middleware/audit');
const { Op } = require('sequelize');

// الحصول على جميع المستخدمين
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, branchId, isActive } = req.query;
    
    const offset = (page - 1) * limit;
    const where = {};

    // فلترة حسب الدور
    if (role) {
      where.role = role;
    }

    // فلترة حسب الفرع
    if (req.user.role !== 'admin') {
      where.branchId = req.user.branchId;
    } else if (branchId) {
      where.branchId = branchId;
    }

    // فلترة حسب الحالة
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [{ model: Branch, as: 'branch', attributes: ['id', 'branchName', 'branchCode'] }],
      attributes: { exclude: ['passwordHash'] },
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        users: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get Users Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// إنشاء مستخدم جديد
exports.createUser = async (req, res) => {
  try {
    const { name, username, password, email, phone, role, branchId } = req.body;

    // التحقق من صحة البيانات
    if (!name || !username || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال جميع الحقول المطلوبة'
      });
    }

    // التحقق من عدم وجود المستخدم
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'اسم المستخدم موجود مسبقاً'
      });
    }

    // تحديد الفرع
    let userBranchId = branchId;
    if (req.user.role !== 'admin') {
      userBranchId = req.user.branchId;
    }

    const user = await User.create({
      name,
      username,
      passwordHash: password,
      email,
      phone,
      role,
      branchId: userBranchId
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'CREATE',
      'users',
      user.id,
      null,
      user.toJSON(),
      req
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المستخدم بنجاح',
      data: { user }
    });
  } catch (error) {
    console.error('Create User Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// تحديث مستخدم
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin' && user.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لتحديث هذا المستخدم'
      });
    }

    const oldValues = user.toJSON();

    await user.update(updateData);

    const newValues = user.toJSON();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'UPDATE',
      'users',
      user.id,
      oldValues,
      newValues,
      req
    );

    res.json({
      success: true,
      message: 'تم تحديث المستخدم بنجاح',
      data: { user }
    });
  } catch (error) {
    console.error('Update User Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// حذف مستخدم
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لحذف هذا المستخدم'
      });
    }

    await user.destroy();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'DELETE',
      'users',
      user.id,
      user.toJSON(),
      null,
      req
    );

    res.json({
      success: true,
      message: 'تم حذف المستخدم بنجاح'
    });
  } catch (error) {
    console.error('Delete User Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};
