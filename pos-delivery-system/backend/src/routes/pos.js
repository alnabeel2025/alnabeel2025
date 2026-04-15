const express = require('express');
const router = express.Router();
const posController = require('../controllers/posController');
const { authMiddleware } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

// الحصول على نقاط البيع
router.get('/', posController.getPOSTerminals);

// إنشاء نقطة بيع جديدة
router.post('/', posController.createPOSTerminal);

// تحديث نقطة بيع
router.put('/:id', posController.updatePOSTerminal);

// حذف نقطة بيع
router.delete('/:id', posController.deletePOSTerminal);

module.exports = router;
