const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // التحقق من وجود التوكن في الهيدر
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح - الرجاء تسجيل الدخول'
      });
    }

    const token = authHeader.split(' ')[1];
    
    // التحقق من صحة التوكن
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // جلب بيانات المستخدم
    const user = await User.findByPk(decoded.userId);
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح - المستخدم غير نشط'
      });
    }

    // إضافة بيانات المستخدم للطلب
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      branchId: user.branchId
    };

    next();
  } catch (error) {
    console.error('Auth Error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'التوكن غير صالح'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'انتهت صلاحية التوكن'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'خطأ في الخادم'
    });
  }
};

// التحقق من الصلاحيات حسب الدور
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح - الرجاء تسجيل الدخول'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك الصلاحية للوصول لهذا المورد'
      });
    }

    next();
  };
};

// التحقق من أن المستخدم يتبع الفرع الصحيح
const checkBranchAccess = (req, res, next) => {
  // المدير يمكنه الوصول لجميع الفروع
  if (req.user.role === 'admin') {
    return next();
  }

  const branchIdFromParams = req.params.branchId || req.body.branchId;
  
  if (branchIdFromParams && branchIdFromParams !== req.user.branchId) {
    return res.status(403).json({
      success: false,
      message: 'ليس لديك الصلاحية للوصول لهذا الفرع'
    });
  }

  next();
};

module.exports = {
  authMiddleware,
  authorize,
  checkBranchAccess
};
