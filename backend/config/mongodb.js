const dns = require('dns');
const mongoose = require('mongoose');
const { MongoClient } = require('mongodb');
const { config } = require('./env');

// On local Windows machines where ISP/router DNS refuses SRV queries, use public DNS.
// On Vercel cloud, use the platform's fast native DNS.
if (!config.isVercel && config.mongodbUri && config.mongodbUri.startsWith('mongodb+srv://')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

let nativeClient = null;
let nativeDb = null;

/**
 * Connects to MongoDB Atlas using Mongoose (primary ODM for application models).
 * Throws an error if connection fails so the server never silently runs without MongoDB.
 */
async function connectMongoose(uri = config.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB Atlas.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log('[MongoDB/Mongoose] Connected successfully.');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB/Mongoose] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB/Mongoose] Disconnected.');
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

/**
 * Connects using the official MongoDB Native Node.js Driver.
 * Used exclusively by the dedicated syllabus demonstration service (Module 8)
 * to showcase native driver connectivity without conflicting writes with Mongoose.
 */
async function connectNativeMongoDB(uri = config.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required for Native MongoDB Driver.');
  }

  if (nativeDb) {
    return { client: nativeClient, db: nativeDb };
  }

  nativeClient = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  await nativeClient.connect();
  nativeDb = nativeClient.db();
  console.log('[MongoDB/NativeDriver] Connected successfully.');
  return { client: nativeClient, db: nativeDb };
}

function getNativeDb() {
  if (!nativeDb) {
    throw new Error('Native MongoDB client is not connected.');
  }
  return nativeDb;
}

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

async function closeMongoConnections() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (nativeClient) {
    await nativeClient.close();
    nativeClient = null;
    nativeDb = null;
  }
}

module.exports = {
  connectMongoose,
  connectNativeMongoDB,
  getNativeDb,
  isMongoConnected,
  closeMongoConnections,
};
