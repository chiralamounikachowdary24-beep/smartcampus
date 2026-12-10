const express = require('express');
const { body, param } = require('express-validator');
const announcementController = require('../controllers/announcementController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', announcementController.listAnnouncements);

router.post(
  '/',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
    body('content').trim().notEmpty().withMessage('Content is required'),
    body('category')
      .optional()
      .isIn(['general', 'academic', 'exam', 'event', 'urgent', 'placement']),
    body('targetAudience').optional().isIn(['ALL', 'STUDENT', 'FACULTY']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
  ],
  validateRequest,
  announcementController.createAnnouncement
);

router.put(
  '/:id',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    param('id').isMongoId().withMessage('Invalid announcement ID'),
    body('category')
      .optional()
      .isIn(['general', 'academic', 'exam', 'event', 'urgent', 'placement']),
    body('targetAudience').optional().isIn(['ALL', 'STUDENT', 'FACULTY']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
  ],
  validateRequest,
  announcementController.updateAnnouncement
);

router.delete(
  '/:id',
  authorizeRoles('ADMIN', 'FACULTY'),
  [param('id').isMongoId().withMessage('Invalid announcement ID')],
  validateRequest,
  announcementController.deleteAnnouncement
);

module.exports = router;
