const fs = require('fs');
const path = require('path');
const { config, validateEnv } = require('../config/env');
const { connectSQLite, initializeSQLite } = require('../config/sqlite');
const { connectMongoose, isMongoConnected } = require('../config/mongodb');
const app = require('../app');

let initPromise = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      validateEnv({ requireMongo: true });

      let copiedBundledDb = false;
      if (config.isVercel) {
        const bundledDb = path.resolve(__dirname, '..', 'database', 'campusconnect.db');
        if (fs.existsSync(bundledDb) && !fs.existsSync(config.sqliteDbPath)) {
          fs.copyFileSync(bundledDb, config.sqliteDbPath);
          copiedBundledDb = true;
        }
      }

      // Connect SQLite and MongoDB in parallel on cold start
      await Promise.all([
        copiedBundledDb ? connectSQLite() : initializeSQLite(),
        isMongoConnected() ? Promise.resolve() : connectMongoose(),
      ]);
    })();
  }
  return initPromise;
}

module.exports = async (req, res) => {
  await ensureInitialized();
  return app(req, res);
};
