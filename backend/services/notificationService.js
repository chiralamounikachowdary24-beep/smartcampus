const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorMiddleware');

async function getUserNotifications(userId, query = {}) {
  const filter = { userId };
  if (query.isRead !== undefined) {
    filter.isRead = query.isRead === 'true';
  }

  const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(50);
  const unreadCount = await Notification.countDocuments({ userId, isRead: false });

  return {
    items: notifications,
    unreadCount,
  };
}

async function markNotificationAsRead(id, userId) {
  const notification = await Notification.findById(id);
  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (notification.userId.toString() !== userId.toString()) {
    throw new AppError('Access denied. You can only modify your own notifications.', 403);
  }

  notification.isRead = true;
  await notification.save();
  return notification;
}

module.exports = {
  getUserNotifications,
  markNotificationAsRead,
};
