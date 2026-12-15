const express = require('express');
const { body, param } = require('express-validator');
const complaintController = require('../controllers/complaintController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', complaintController.listComplaints);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid complaint ID')],
  validateRequest,
  complaintController.getComplaint
);

router.post(
  '/',
  authorizeRoles('STUDENT'),
  [
    body('subject').trim().notEmpty().withMessage('Subject is required').isLength({ max: 200 }),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category')
      .optional()
      .isIn(['academic', 'infrastructure', 'hostel', 'transport', 'it_support', 'other']),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  ],
  validateRequest,
  complaintController.createComplaint
);

router.patch(
  '/:id/status',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    param('id').isMongoId().withMessage('Invalid complaint ID'),
    body('status')
      .optional()
      .isIn(['pending', 'in_progress', 'resolved', 'rejected'])
      .withMessage('Invalid complaint status'),
    body('assignedTo').optional({ nullable: true }).isMongoId().withMessage('Invalid assignedTo user ID'),
  ],
  validateRequest,
  complaintController.updateStatus
);

router.post(
  '/:id/responses',
  [
    param('id').isMongoId().withMessage('Invalid complaint ID'),
    body('message').trim().notEmpty().withMessage('Response message is required'),
  ],
  validateRequest,
  complaintController.addResponse
);

router.delete(
  '/:id',
  authorizeRoles('ADMIN', 'STUDENT'),
  [param('id').isMongoId().withMessage('Invalid complaint ID')],
  validateRequest,
  complaintController.deleteComplaint
);

module.exports = router;
