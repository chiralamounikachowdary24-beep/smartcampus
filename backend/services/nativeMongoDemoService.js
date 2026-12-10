/**
 * Module 8 Demonstration: Official MongoDB Native Node.js Driver Service
 *
 * Why both Native Driver and Mongoose are in this project:
 * - Mongoose (ODM) is used for all regular CampusConnect application collections
 *   because it provides schemas, validation, hooks, and type casting.
 * - The Official MongoDB Native Driver (`mongodb`) is demonstrated here on a
 *   dedicated `nativeDriverDemos` collection so there are no conflicting writes
 *   between two data-access layers.
 */
const { connectNativeMongoDB, getNativeDb } = require('../config/mongodb');

const DEMO_COLLECTION = 'nativeDriverDemos';

async function runNativeDriverDemo() {
  const { db } = await connectNativeMongoDB();
  const collection = db.collection(DEMO_COLLECTION);

  // 1. Ping server using native command
  const pingResult = await db.command({ ping: 1 });

  // 2. Insert a sample diagnostic record using native insertOne
  const doc = {
    source: 'NativeMongoDBDriver',
    syllabusModule: 'Module 8 - MongoDB and Node.js Integration',
    checkedAt: new Date(),
    driverVersion: require('mongodb/package.json').version,
  };
  const insertResult = await collection.insertOne(doc);

  // 3. Query recent records using native find + sort + limit + toArray
  const recentChecks = await collection
    .find({}, { projection: { _id: 1, source: 1, syllabusModule: 1, checkedAt: 1 } })
    .sort({ checkedAt: -1 })
    .limit(5)
    .toArray();

  // 4. Count total documents
  const totalCount = await collection.countDocuments();

  // 5. Clean up older demo records beyond the latest 10 to keep the collection tidy
  if (totalCount > 10) {
    const oldest = await collection
      .find({})
      .sort({ checkedAt: 1 })
      .limit(totalCount - 10)
      .toArray();
    const idsToDelete = oldest.map((item) => item._id);
    if (idsToDelete.length > 0) {
      await collection.deleteMany({ _id: { $in: idsToDelete } });
    }
  }

  return {
    ping: pingResult,
    insertedId: insertResult.insertedId,
    totalDemoRecords: totalCount,
    recentChecks,
  };
}

function getNativeCollectionStats() {
  const db = getNativeDb();
  return db.stats();
}

module.exports = {
  runNativeDriverDemo,
  getNativeCollectionStats,
};
