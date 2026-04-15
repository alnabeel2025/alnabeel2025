const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, authorize } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

// الحصول على المستخدمين (للمدير فقط)
router.get('/', authorize('admin'), userController.getUsers);

// إنشاء مستخدم جديد (للمدير فقط)
router.post('/', authorize('admin'), userController.createUser);

// تحديث مستخدم
router.put('/:id', userController.updateUser);

// حذف مستخدم (للمدير فقط)
router.delete('/:id', authorize('admin'), userController.deleteUser);

module.exports = router;
