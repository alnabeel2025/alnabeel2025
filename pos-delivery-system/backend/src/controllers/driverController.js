const { Driver, Branch } = require('../models');
const { createAuditLog } = require('../middleware/audit');

// الحصول على جميع السائقين
exports.getDrivers = async (req, res) => {
  try {
    const { branchId, isActive } = req.query;
    
    const where = {};

    // فلترة حسب الفرع
    if (req.user.role !== 'admin') {
      where.branchId = req.user.branchId;
    } else if (branchId) {
      where.branchId = branchId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const drivers = await Driver.findAll({
      where,
      include: [{ model: Branch, as: 'branch', attributes: ['id', 'branchName', 'branchCode'] }],
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: { drivers }
    });
  } catch (error) {
    console.error('Get Drivers Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// إنشاء سائق جديد
exports.createDriver = async (req, res) => {
  try {
    const { branchId, name, employeeCode, phone, licenseNumber } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال اسم السائق'
      });
    }

    let userBranchId = branchId;
    if (req.user.role !== 'admin') {
      userBranchId = req.user.branchId;
    }

    const driver = await Driver.create({
      branchId: userBranchId,
      name,
      employeeCode,
      phone,
      licenseNumber
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'CREATE',
      'drivers',
      driver.id,
      null,
      driver.toJSON(),
      req
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء السائق بنجاح',
      data: { driver }
    });
  } catch (error) {
    console.error('Create Driver Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// تحديث سائق
exports.updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin' && driver.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لتحديث هذا السائق'
      });
    }

    const oldValues = driver.toJSON();

    await driver.update(updateData);

    const newValues = driver.toJSON();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'UPDATE',
      'drivers',
      driver.id,
      oldValues,
      newValues,
      req
    );

    res.json({
      success: true,
      message: 'تم تحديث السائق بنجاح',
      data: { driver }
    });
  } catch (error) {
    console.error('Update Driver Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// حذف سائق
exports.deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;

    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لحذف هذا السائق'
      });
    }

    await driver.destroy();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'DELETE',
      'drivers',
      driver.id,
      driver.toJSON(),
      null,
      req
    );

    res.json({
      success: true,
      message: 'تم حذف السائق بنجاح'
    });
  } catch (error) {
    console.error('Delete Driver Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};
