const { Balance, User, Branch, POSTerminal, Driver } = require('../models');
const { Op } = require('sequelize');
const { createAuditLog } = require('../middleware/audit');

// إنشاء موازنة جديدة
exports.createBalance = async (req, res) => {
  try {
    const {
      type,
      branchId,
      posId,
      driverId,
      balanceNumber,
      sequenceNumber,
      balanceDate,
      madaAmount,
      visaAmount,
      masterAmount,
      gccNetworkAmount,
      cashAmount,
      notes
    } = req.body;

    // التحقق من صحة البيانات
    if (!type || !balanceNumber || !balanceDate) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال جميع الحقول المطلوبة'
      });
    }

    // التحقق من نوع الموازنة
    if (type === 'POS' && !posId) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء اختيار نقطة البيع'
      });
    }

    if (type === 'DELIVERY' && !driverId) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء اختيار السائق'
      });
    }

    // التحقق من عدم تكرار الموازنة
    const existingBalance = await Balance.findOne({
      where: {
        balanceNumber,
        balanceDate,
        [type === 'POS' ? 'posId' : 'driverId']: type === 'POS' ? posId : driverId
      }
    });

    if (existingBalance) {
      return res.status(409).json({
        success: false,
        message: 'هذه الموازنة مسجلة مسبقاً لهذا اليوم'
      });
    }

    // تحديد الفرع
    let userBranchId = branchId;
    if (req.user.role !== 'admin') {
      userBranchId = req.user.branchId;
    }

    // إنشاء الموازنة
    const balance = await Balance.create({
      type,
      userId: req.user.id,
      branchId: userBranchId,
      posId: type === 'POS' ? posId : null,
      driverId: type === 'DELIVERY' ? driverId : null,
      balanceNumber,
      sequenceNumber,
      balanceDate,
      madaAmount: madaAmount || 0,
      visaAmount: visaAmount || 0,
      masterAmount: masterAmount || 0,
      gccNetworkAmount: gccNetworkAmount || 0,
      cashAmount: cashAmount || 0,
      notes
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'CREATE',
      'balances',
      balance.id,
      null,
      balance.toJSON(),
      req
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء الموازنة بنجاح',
      data: { balance }
    });
  } catch (error) {
    console.error('Create Balance Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// الحصول على جميع الموازنات (مع الفلترة)
exports.getBalances = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      branchId,
      startDate,
      endDate,
      status,
      posId,
      driverId
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // فلترة حسب النوع
    if (type) {
      where.type = type;
    }

    // فلترة حسب الفرع
    if (req.user.role !== 'admin') {
      where.branchId = req.user.branchId;
    } else if (branchId) {
      where.branchId = branchId;
    }

    // فلترة حسب التاريخ
    if (startDate || endDate) {
      where.balanceDate = {};
      if (startDate) where.balanceDate[Op.gte] = startDate;
      if (endDate) where.balanceDate[Op.lte] = endDate;
    }

    // فلترة حسب الحالة
    if (status) {
      where.status = status;
    }

    // فلترة حسب نقطة البيع
    if (posId) {
      where.posId = posId;
    }

    // فلترة حسب السائق
    if (driverId) {
      where.driverId = driverId;
    }

    const { count, rows } = await Balance.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'username'] },
        { model: Branch, as: 'branch', attributes: ['id', 'branchName', 'branchCode'] },
        { model: POSTerminal, as: 'posTerminal', attributes: ['id', 'posNumber', 'posName'] },
        { model: Driver, as: 'driver', attributes: ['id', 'name', 'employeeCode'] },
        { model: User, as: 'verifier', attributes: ['id', 'name'], as: 'verifier' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        balances: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get Balances Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// الحصول على موازنة محددة
exports.getBalanceById = async (req, res) => {
  try {
    const { id } = req.params;

    const balance = await Balance.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'username'] },
        { model: Branch, as: 'branch', attributes: ['id', 'branchName', 'branchCode'] },
        { model: POSTerminal, as: 'posTerminal', attributes: ['id', 'posNumber', 'posName'] },
        { model: Driver, as: 'driver', attributes: ['id', 'name', 'employeeCode'] }
      ]
    });

    if (!balance) {
      return res.status(404).json({
        success: false,
        message: 'الموازنة غير موجودة'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin' && balance.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية للوصول لهذه الموازنة'
      });
    }

    res.json({
      success: true,
      data: { balance }
    });
  } catch (error) {
    console.error('Get Balance Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// تحديث موازنة
exports.updateBalance = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const balance = await Balance.findByPk(id);

    if (!balance) {
      return res.status(404).json({
        success: false,
        message: 'الموازنة غير موجودة'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin' && balance.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لتحديث هذه الموازنة'
      });
    }

    // لا يمكن تحديث موازنة تم التحقق منها
    if (balance.status === 'verified') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن تحديث موازنة تم التحقق منها'
      });
    }

    const oldValues = balance.toJSON();

    await balance.update(updateData);

    const newValues = balance.toJSON();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'UPDATE',
      'balances',
      balance.id,
      oldValues,
      newValues,
      req
    );

    res.json({
      success: true,
      message: 'تم تحديث الموازنة بنجاح',
      data: { balance }
    });
  } catch (error) {
    console.error('Update Balance Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// حذف موازنة
exports.deleteBalance = async (req, res) => {
  try {
    const { id } = req.params;

    const balance = await Balance.findByPk(id);

    if (!balance) {
      return res.status(404).json({
        success: false,
        message: 'الموازنة غير موجودة'
      });
    }

    // التحقق من الصلاحية
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية لحذف هذه الموازنة'
      });
    }

    // لا يمكن حذف موازنة تم التحقق منها
    if (balance.status === 'verified') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن حذف موازنة تم التحقق منها'
      });
    }

    await balance.destroy();

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'DELETE',
      'balances',
      balance.id,
      balance.toJSON(),
      null,
      req
    );

    res.json({
      success: true,
      message: 'تم حذف الموازنة بنجاح'
    });
  } catch (error) {
    console.error('Delete Balance Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// التحقق من موازنة
exports.verifyBalance = async (req, res) => {
  try {
    const { id } = req.params;

    const balance = await Balance.findByPk(id);

    if (!balance) {
      return res.status(404).json({
        success: false,
        message: 'الموازنة غير موجودة'
      });
    }

    await balance.update({
      status: 'verified',
      verifiedBy: req.user.id,
      verifiedAt: new Date()
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'VERIFY',
      'balances',
      balance.id,
      null,
      { status: 'verified', verifiedBy: req.user.id },
      req
    );

    res.json({
      success: true,
      message: 'تم التحقق من الموازنة بنجاح',
      data: { balance }
    });
  } catch (error) {
    console.error('Verify Balance Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// رفض موازنة
exports.rejectBalance = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const balance = await Balance.findByPk(id);

    if (!balance) {
      return res.status(404).json({
        success: false,
        message: 'الموازنة غير موجودة'
      });
    }

    await balance.update({
      status: 'rejected',
      notes: balance.notes + (balance.notes ? '\n' : '') + `سبب الرفض: ${reason}`
    });

    // تسجيل في سجل التعديلات
    await createAuditLog(
      req.user.id,
      'REJECT',
      'balances',
      balance.id,
      null,
      { status: 'rejected', reason },
      req
    );

    res.json({
      success: true,
      message: 'تم رفض الموازنة',
      data: { balance }
    });
  } catch (error) {
    console.error('Reject Balance Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};

// الحصول على إحصائيات الموازنات
exports.getBalanceStats = async (req, res) => {
  try {
    const { startDate, endDate, branchId } = req.query;

    const where = {};

    // فلترة حسب الفرع
    if (req.user.role !== 'admin') {
      where.branchId = req.user.branchId;
    } else if (branchId) {
      where.branchId = branchId;
    }

    // فلترة حسب التاريخ
    if (startDate || endDate) {
      where.balanceDate = {};
      if (startDate) where.balanceDate[Op.gte] = startDate;
      if (endDate) where.balanceDate[Op.lte] = endDate;
    }

    const stats = await Balance.findAll({
      where,
      attributes: [
        'type',
        [require('sequelize').fn('SUM', require('sequelize').col('mada_amount')), 'totalMada'],
        [require('sequelize').fn('SUM', require('sequelize').col('visa_amount')), 'totalVisa'],
        [require('sequelize').fn('SUM', require('sequelize').col('master_amount')), 'totalMaster'],
        [require('sequelize').fn('SUM', require('sequelize').col('gcc_network_amount')), 'totalGccNetwork'],
        [require('sequelize').fn('SUM', require('sequelize').col('cash_amount')), 'totalCash'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'totalCount']
      ],
      group: ['type']
    });

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Get Stats Error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في الخادم'
    });
  }
};
