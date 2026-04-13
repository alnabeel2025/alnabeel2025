const { Branch } = require('../models');
const { createAuditLog } = require('../middleware/audit');

// الحصول على جميع الفروع
exports.getBranches = async (req, res) => {
  try {
    const { isActive } = req.query;
    
    const where = {};

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const branches = await Branch.findAll({
      where,
      order: [['branchName', 'ASC']]
    });

    res.json({
      success: true,
      data: { branches }
    });
  } catch (error) {
    console.error('Get Branches Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// إنشاء فرع جديد
exports.createBranch = async (req, res) => {
  try {
    const { branchName, branchCode, address, phone, email } = req.body;

    if (!branchName) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال اسم الفرع'
      });
    }

    const branch = await Branch.create({
      branchName,
      branchCode,
      address,
      phone,
      email
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'CREATE',
      'branches',
      branch.id,
      null,
      branch.toJSON(),
      req
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء الفرع بنجاح',
      data: { branch }
    });
  } catch (error) {
    console.error('Create Branch Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// تحديث فرع
exports.updateBranch = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const branch = await Branch.findByPk(id);

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'الفرع غير موجود'
      });
    }

    const oldValues = branch.toJSON();

    await branch.update(updateData);

    const newValues = branch.toJSON();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'UPDATE',
      'branches',
      branch.id,
      oldValues,
      newValues,
      req
    );

    res.json({
      success: true,
      message: 'تم تحديث الفرع بنجاح',
      data: { branch }
    });
  } catch (error) {
    console.error('Update Branch Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// حذف فرع
exports.deleteBranch = async (req, res) => {
  try {
    const { id } = req.params;

    const branch = await Branch.findByPk(id);

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'الفرع غير موجود'
      });
    }

    await branch.destroy();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'DELETE',
      'branches',
      branch.id,
      branch.toJSON(),
      null,
      req
    );

    res.json({
      success: true,
      message: 'تم حذف الفرع بنجاح'
    });
  } catch (error) {
    console.error('Delete Branch Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};
