const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const feedbackService = require('../services/feedbackService');
const { logActivity } = require('../services/activityService');

const listFeedback = asyncHandler(async (req, res) => {
  const result = await feedbackService.getFeedbackList(req.query, req.user);
  return sendSuccess(res, 200, 'Feedback fetched successfully', result);
});

const createFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.createFeedback(req.body, req.user._id);
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Feedback',
    description: `Submitted feedback: ${feedback.subject} (${feedback.rating}/5)`,
  });
  return sendSuccess(res, 201, 'Feedback submitted successfully', feedback);
});

module.exports = {
  listFeedback,
  createFeedback,
};
