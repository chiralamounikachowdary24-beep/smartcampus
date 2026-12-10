const User = require('../models/User');
const { verifyToken } = require('../utils/jwtHelper');
const { sendError } = require('../utils/apiResponse');

/**
 * Authentication Middleware (Module 4 & Module 5)
 * Supports both HTTP-only cookie (`campusconnect_token`) for browser clients
 * and `Authorization: Bearer <token>` header for Postman/API clients.
 */
async function authenticate(req, res, next) {
  try {
    let token = null;

    if (req.cookies && req.cookies.campusconnect_token) {
      token = req.cookies.campusconnect_token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return sendError(res, 401, 'Authentication required. No token provided.');
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Token has expired. Please log in again.');
      }
      return sendError(res, 401, 'Invalid authentication token.');
    }

    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      return sendError(res, 401, 'User associated with this token no longer exists.');
    }

    if (!user.isActive) {
      return sendError(res, 403, 'Account is deactivated. Contact an administrator.');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  authenticate,
};
