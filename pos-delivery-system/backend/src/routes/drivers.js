const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const { authMiddleware } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

// الحصول على السائقين
router.get('/', driverController.getDrivers);

// إنشاء سائق جديد
router.post('/', driverController.createDriver);

// تحديث سائق
router.put('/:id', driverController.updateDriver);

// حذف سائق
router.delete('/:id', driverController.deleteDriver);

module.exports = router;
