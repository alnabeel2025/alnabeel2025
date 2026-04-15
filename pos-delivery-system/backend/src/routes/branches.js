const express = require('express');
const router = express.Router();
const branchController = require('../controllers/branchController');
const { authMiddleware, authorize } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

// الحصول على الفروع
router.get('/', branchController.getBranches);

// إنشاء فرع جديد (للمدير فقط)
router.post('/', authorize('admin'), branchController.createBranch);

// تحديث فرع (للمدير فقط)
router.put('/:id', authorize('admin'), branchController.updateBranch);

// حذف فرع (للمدير فقط)
router.delete('/:id', authorize('admin'), branchController.deleteBranch);

module.exports = router;
