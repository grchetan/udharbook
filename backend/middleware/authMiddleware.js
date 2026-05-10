// =============================================
// Auth Middleware - JWT Token verify karo
// =============================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Header se token lo
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Token nahi mila
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Pehle login karo.'
    });
  }

  try {
    // Token verify karo
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // User dhundo
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User nahi mila. Dobara login karo.'
      });
    }

    if (!req.user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account deactivated hai.'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token. Dobara login karo.'
    });
  }
};

module.exports = { protect };
