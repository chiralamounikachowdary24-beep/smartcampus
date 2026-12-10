const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

async function logActivity({ userId = null, action, module, description }) {
  try {
    await ActivityLog.create({
      userId,
      action,
      module,
      description,
    });
  } catch (err) {
    console.error('[ActivityLog] Failed to record activity:', err.message);
  }
}

async function createNotification({ userId, title, message, type = 'info' }) {
  try {
    return await Notification.create({
      userId,
      title,
      message,
      type,
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err.message);
    return null;
  }
}

module.exports = {
  logActivity,
  createNotification,
};
