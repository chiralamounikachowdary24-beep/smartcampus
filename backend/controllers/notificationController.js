const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const notificationService = require('../services/notificationService');

const listNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.getUserNotifications(req.user._id, req.query);
  return sendSuccess(res, 200, 'Notifications fetched successfully', result);
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationAsRead(
    req.params.id,
    req.user._id
  );
  return sendSuccess(res, 200, 'Notification marked as read', notification);
});

module.exports = {
  listNotifications,
  markAsRead,
};
