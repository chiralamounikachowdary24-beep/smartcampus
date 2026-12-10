const fs = require('fs');
const path = require('path');
const { config, validateEnv } = require('../config/env');
const { initializeSQLite } = require('../config/sqlite');
const { connectMongoose, isMongoConnected } = require('../config/mongodb');
const app = require('../app');

let initPromise = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      validateEnv({ requireMongo: true });

      // On Vercel serverless, copy bundled read-only SQLite DB (if present) to writable /tmp
      if (config.isVercel) {
        const bundledDb = path.resolve(__dirname, '..', 'database', 'campusconnect.db');
        if (fs.existsSync(bundledDb) && !fs.existsSync(config.sqliteDbPath)) {
          fs.copyFileSync(bundledDb, config.sqliteDbPath);
        }
      }

      await initializeSQLite();
      if (!isMongoConnected()) {
        await connectMongoose();
      }
    })();
  }
  return initPromise;
}

module.exports = async (req, res) => {
  await ensureInitialized();
  return app(req, res);
};
