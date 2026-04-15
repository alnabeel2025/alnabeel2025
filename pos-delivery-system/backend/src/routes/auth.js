const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

// تسجيل الدخول - عام
router.post('/login', authController.login);

// تسجيل الخروج - محمي
router.post('/logout', authMiddleware, authController.logout);

// الحصول على بيانات المستخدم الحالي - محمي
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
