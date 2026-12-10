const express = require('express');
const { body } = require('express-validator');
const feedbackController = require('../controllers/feedbackController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', feedbackController.listFeedback);

router.post(
  '/',
  authorizeRoles('STUDENT'),
  [
    body('subject').trim().notEmpty().withMessage('Subject is required').isLength({ max: 150 }),
    body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  validateRequest,
  feedbackController.createFeedback
);

module.exports = router;
