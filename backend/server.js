const http = require('http');
const { config, validateEnv } = require('./config/env');
const { initializeSQLite, closeSQLite } = require('./config/sqlite');
const { connectMongoose, connectNativeMongoDB, closeMongoConnections } = require('./config/mongodb');
const app = require('./app');

let server;

async function startServer() {
  try {
    // 1. Validate required environment variables (fail fast if missing or placeholder)
    validateEnv({ requireMongo: true });

    // 2. Initialize SQLite relational database & schema
    await initializeSQLite();
    console.log('[SQLite] Database initialized and foreign keys enabled.');

    // 3. Connect to MongoDB Atlas via Mongoose and Native Driver
    await connectMongoose();
    await connectNativeMongoDB();

    // 4. Start HTTP server using Node.js http module + Express app
    server = http.createServer(app);
    server.listen(config.port, () => {
      console.log(
        `[CampusConnect] Server running in ${config.nodeEnv} mode on http://localhost:${config.port}`
      );
    });
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[CampusConnect] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await closeMongoConnections().catch(() => {});
      await closeSQLite().catch(() => {});
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
