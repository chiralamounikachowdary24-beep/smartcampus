const express = require('express');
const { param } = require('express-validator');
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', notificationController.listNotifications);

router.patch(
  '/:id/read',
  [param('id').isMongoId().withMessage('Invalid notification ID')],
  validateRequest,
  notificationController.markAsRead
);

module.exports = router;
