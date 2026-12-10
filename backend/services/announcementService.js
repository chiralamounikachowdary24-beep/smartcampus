const Announcement = require('../models/Announcement');
const { AppError } = require('../middleware/errorMiddleware');
const { buildQueryOptions, buildCaseInsensitiveRegex } = require('../utils/queryHelper');

async function getAnnouncements(query = {}, userRole = 'STUDENT') {
  const filter = {};

  // Students and faculty only see announcements targeted to ALL or their role (unless ADMIN)
  if (userRole === 'STUDENT') {
    filter.targetAudience = { $in: ['ALL', 'STUDENT'] };
  } else if (userRole === 'FACULTY') {
    filter.targetAudience = { $in: ['ALL', 'FACULTY'] };
  } else if (query.targetAudience) {
    filter.targetAudience = query.targetAudience;
  }

  if (query.category) filter.category = query.category;
  if (query.priority) filter.priority = query.priority;

  const searchRegex = buildCaseInsensitiveRegex(query.search);
  if (searchRegex) {
    filter.$or = [{ title: searchRegex }, { content: searchRegex }];
  }

  const { page, limit, skip, sort } = buildQueryOptions(
    query,
    ['createdAt', 'publishedAt', 'priority', 'title'],
    'publishedAt'
  );

  const [items, total] = await Promise.all([
    Announcement.find(filter)
      .populate('authorId', 'fullName email role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Announcement.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

async function createAnnouncement(data, authorId) {
  const announcement = await Announcement.create({
    ...data,
    authorId,
  });
  return announcement.populate('authorId', 'fullName email role');
}

async function updateAnnouncement(id, data, user) {
  const announcement = await Announcement.findById(id);
  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  if (user.role === 'FACULTY' && announcement.authorId.toString() !== user._id.toString()) {
    throw new AppError('You can only update announcements you created.', 403);
  }

  const updatable = ['title', 'content', 'category', 'targetAudience', 'priority', 'attachment'];
  for (const field of updatable) {
    if (data[field] !== undefined) {
      announcement[field] = data[field];
    }
  }

  await announcement.save();
  return announcement.populate('authorId', 'fullName email role');
}

async function deleteAnnouncement(id, user) {
  const announcement = await Announcement.findById(id);
  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  if (user.role === 'FACULTY' && announcement.authorId.toString() !== user._id.toString()) {
    throw new AppError('You can only delete announcements you created.', 403);
  }

  await announcement.deleteOne();
  return { deletedId: id };
}

module.exports = {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
