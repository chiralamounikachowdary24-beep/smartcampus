const { validateEnv } = require('../config/env');
const { initializeSQLite } = require('../config/sqlite');
const { connectMongoose, isMongoConnected } = require('../config/mongodb');
const app = require('../app');

let initPromise = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      validateEnv({ requireMongo: true });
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
