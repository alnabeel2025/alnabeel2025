const { POSTerminal, Branch } = require('../models');
const { createAuditLog } = require('../middleware/audit');

// الحصول على جميع نقاط البيع
exports.getPOSTerminals = async (req, res) => {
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

    const posTerminals = await POSTerminal.findAll({
      where,
      include: [{ model: Branch, as: 'branch', attributes: ['id', 'branchName', 'branchCode'] }],
      order: [['posNumber', 'ASC']]
    });

    res.json({
      success: true,
      data: { posTerminals }
    });
  } catch (error) {
    console.error('Get POS Terminals Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// إنشاء نقطة بيع جديدة
exports.createPOSTerminal = async (req, res) => {
  try {
    const { branchId, posNumber, posName } = req.body;

    if (!posNumber) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال رقم نقطة البيع'
      });
    }

    let userBranchId = branchId;
    if (req.user.role !== 'admin') {
      userBranchId = req.user.branchId;
    }

    const posTerminal = await POSTerminal.create({
      branchId: userBranchId,
      posNumber,
      posName
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'CREATE',
      'pos_terminals',
      posTerminal.id,
      null,
      posTerminal.toJSON(),
      req
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء نقطة البيع بنجاح',
      data: { posTerminal }
    });
  } catch (error) {
    console.error('Create POS Terminal Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// تحديث نقطة بيع
exports.updatePOSTerminal = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const posTerminal = await POSTerminal.findByPk(id);

    if (!posTerminal) {
      return res.status(404).json({
        success: false,
        message: 'نقطة البيع غير موجودة'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin' && posTerminal.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لتحديث نقطة البيع'
      });
    }

    const oldValues = posTerminal.toJSON();

    await posTerminal.update(updateData);

    const newValues = posTerminal.toJSON();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'UPDATE',
      'pos_terminals',
      posTerminal.id,
      oldValues,
      newValues,
      req
    );

    res.json({
      success: true,
      message: 'تم تحديث نقطة البيع بنجاح',
      data: { posTerminal }
    });
  } catch (error) {
    console.error('Update POS Terminal Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// حذف نقطة بيع
exports.deletePOSTerminal = async (req, res) => {
  try {
    const { id } = req.params;

    const posTerminal = await POSTerminal.findByPk(id);

    if (!posTerminal) {
      return res.status(404).json({
        success: false,
        message: 'نقطة البيع غير موجودة'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لحذف نقطة البيع'
      });
    }

    await posTerminal.destroy();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'DELETE',
      'pos_terminals',
      posTerminal.id,
      posTerminal.toJSON(),
      null,
      req
    );

    res.json({
      success: true,
      message: 'تم حذف نقطة البيع بنجاح'
    });
  } catch (error) {
    console.error('Delete POS Terminal Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};
