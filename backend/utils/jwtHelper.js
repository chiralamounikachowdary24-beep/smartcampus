const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

/**
 * Generates a signed JWT containing minimal user identity claims.
 */
function generateToken(user) {
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    {
      id: user._id ? user._id.toString() : user.id,
      email: user.email,
      role: user.role,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn || '7d' }
  );
}

/**
 * Verifies a JWT string and returns the decoded payload.
 */
function verifyToken(token) {
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.verify(token, config.jwtSecret);
}

module.exports = {
  generateToken,
  verifyToken,
};
