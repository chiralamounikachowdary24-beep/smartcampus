const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const announcementService = require('../services/announcementService');
const { logActivity } = require('../services/activityService');

const listAnnouncements = asyncHandler(async (req, res) => {
  const result = await announcementService.getAnnouncements(req.query, req.user.role);
  return sendSuccess(res, 200, 'Announcements fetched successfully', result);
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.createAnnouncement(req.body, req.user._id);
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Announcements',
    description: `Published announcement: ${announcement.title}`,
  });
  return sendSuccess(res, 201, 'Announcement created successfully', announcement);
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.updateAnnouncement(
    req.params.id,
    req.body,
    req.user
  );
  await logActivity({
    userId: req.user._id,
    action: 'UPDATE',
    module: 'Announcements',
    description: `Updated announcement: ${announcement.title}`,
  });
  return sendSuccess(res, 200, 'Announcement updated successfully', announcement);
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const result = await announcementService.deleteAnnouncement(req.params.id, req.user);
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Announcements',
    description: `Deleted announcement ${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Announcement deleted successfully', result);
});

module.exports = {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
