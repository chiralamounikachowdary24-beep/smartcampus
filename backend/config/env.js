const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from backend/.env
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const isVercel = Boolean(process.env.VERCEL);

const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isVercel,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  sqliteDbPath: isVercel
    ? '/tmp/campusconnect.db'
    : process.env.SQLITE_DB_PATH
    ? path.resolve(__dirname, '..', process.env.SQLITE_DB_PATH)
    : path.resolve(__dirname, '..', 'database', 'campusconnect.db'),
  allowDevSeed: process.env.ALLOW_DEV_SEED === 'true',
};

/**
 * Validates that critical environment variables are present and not left as placeholders.
 * Prevents the server from silently running without required database or security config.
 */
function validateEnv({ requireMongo = true } = {}) {
  const missing = [];

  if (!config.jwtSecret || config.jwtSecret.includes('replace_with_')) {
    missing.push('JWT_SECRET');
  }

  if (
    requireMongo &&
    (!config.mongodbUri ||
      config.mongodbUri.includes('<username>') ||
      config.mongodbUri.includes('<password>') ||
      config.mongodbUri.includes('<cluster-url>'))
  ) {
    missing.push('MONGODB_URI');
  }

  if (missing.length > 0) {
    const errorMsg = [
      'CONFIGURATION ERROR: Missing or placeholder required environment variables:',
      ...missing.map((key) => `  - ${key}`),
      'Please copy backend/.env.example to backend/.env and configure valid values.',
    ].join('\n');
    throw new Error(errorMsg);
  }
}

module.exports = {
  config,
  validateEnv,
};
