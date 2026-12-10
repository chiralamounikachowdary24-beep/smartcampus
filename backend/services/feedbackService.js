const Feedback = require('../models/Feedback');
const { buildQueryOptions, buildCaseInsensitiveRegex } = require('../utils/queryHelper');

async function getFeedbackList(query = {}, user) {
  const filter = {};
  if (user.role === 'STUDENT') {
    filter.studentId = user._id;
  }
  if (query.rating) {
    filter.rating = Number(query.rating);
  }
  const searchRegex = buildCaseInsensitiveRegex(query.search);
  if (searchRegex) {
    filter.$or = [{ subject: searchRegex }, { message: searchRegex }];
  }

  const { page, limit, skip, sort } = buildQueryOptions(query, ['createdAt', 'rating'], 'createdAt');

  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .populate('studentId', 'fullName email')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Feedback.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

async function createFeedback(data, studentUserId) {
  const feedback = await Feedback.create({
    studentId: studentUserId,
    subject: data.subject,
    message: data.message,
    rating: Number(data.rating),
  });
  return feedback.populate('studentId', 'fullName email');
}

module.exports = {
  getFeedbackList,
  createFeedback,
};
