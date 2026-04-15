const express = require('express');
const router = express.Router();
const balanceController = require('../controllers/balanceController');
const { authMiddleware, authorize } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

// الحصول على الموازنات
router.get('/', balanceController.getBalances);

// الحصول على إحصائيات الموازنات
router.get('/stats', balanceController.getBalanceStats);

// إنشاء موازنة جديدة
router.post('/', balanceController.createBalance);

// الحصول على موازنة محددة
router.get('/:id', balanceController.getBalanceById);

// تحديث موازنة
router.put('/:id', balanceController.updateBalance);

// التحقق من موازنة (للمدير فقط)
router.post('/:id/verify', authorize('admin'), balanceController.verifyBalance);

// رفض موازنة (للمدير فقط)
router.post('/:id/reject', authorize('admin'), balanceController.rejectBalance);

// حذف موازنة (للمدير فقط)
router.delete('/:id', authorize('admin'), balanceController.deleteBalance);

module.exports = router;
