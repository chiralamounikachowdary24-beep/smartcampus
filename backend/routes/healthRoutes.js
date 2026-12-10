const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { isMongoConnected } = require('../config/mongodb');
const { getOne } = require('../config/sqlite');
const { runNativeDriverDemo } = require('../services/nativeMongoDemoService');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    let sqliteOk = false;
    try {
      const row = await getOne('SELECT 1 AS ok');
      sqliteOk = Boolean(row && row.ok === 1);
    } catch (_) {
      sqliteOk = false;
    }

    return sendSuccess(res, 200, 'CampusConnect API is healthy', {
      status: 'UP',
      timestamp: new Date().toISOString(),
      databases: {
        sqlite: sqliteOk ? 'connected' : 'disconnected',
        mongodb: isMongoConnected() ? 'connected' : 'disconnected',
      },
    });
  })
);

router.get(
  '/native-mongo',
  authenticate,
  authorizeRoles('ADMIN'),
  asyncHandler(async (_req, res) => {
    const demoResult = await runNativeDriverDemo();
    return sendSuccess(res, 200, 'Native MongoDB driver demonstration succeeded', demoResult);
  })
);

module.exports = router;
