const express = require('express');
const { param, body } = require('express-validator');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { AppError } = require('../middleware/errorMiddleware');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);
router.use(authorizeRoles('ADMIN'));

router.get(
  '/activity-logs',
  asyncHandler(async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const filter = {};
    if (req.query.module) filter.module = req.query.module;

    const logs = await ActivityLog.find(filter)
      .populate('userId', 'fullName email role')
      .sort({ createdAt: -1 })
      .limit(limit);

    return sendSuccess(res, 200, 'Activity logs fetched successfully', logs);
  })
);

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Users fetched successfully', users);
  })
);

router.patch(
  '/users/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('isActive').isBoolean().withMessage('isActive must be a boolean'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    user.isActive = req.body.isActive;
    await user.save();
    return sendSuccess(res, 200, 'User account status updated', user.toJSON());
  })
);

module.exports = router;
