const User = require('../models/User');
const { verifyToken } = require('../utils/jwtHelper');
const { sendError } = require('../utils/apiResponse');

// Short-lived in-memory cache (30s) to avoid redundant User.findById calls on parallel dashboard requests
const userCache = new Map();
const CACHE_TTL_MS = 30 * 1000;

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

    const cached = userCache.get(decoded.id);
    let user = null;
    if (cached && cached.expiresAt > Date.now()) {
      user = cached.user;
    } else {
      user = await User.findById(decoded.id).select('-passwordHash').lean();
      if (user) {
        userCache.set(decoded.id, { user, expiresAt: Date.now() + CACHE_TTL_MS });
      }
    }

    if (!user) {
      return sendError(res, 401, 'User associated with this token no longer exists.');
    }

    if (!user.isActive) {
      userCache.delete(decoded.id);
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
