const express = require('express');
const { body, param } = require('express-validator');
const eventController = require('../controllers/eventController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', eventController.listEvents);
router.get('/my-registrations', authorizeRoles('STUDENT'), eventController.getMyRegistrations);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Valid event ID is required')],
  validateRequest,
  eventController.getEvent
);

router.post(
  '/',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    body('title').trim().notEmpty().withMessage('Event title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('event_type')
      .isIn(['academic', 'cultural', 'technical', 'sports', 'workshop', 'seminar', 'other'])
      .withMessage('Invalid event type'),
    body('event_date').notEmpty().withMessage('Event date is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('registration_deadline').notEmpty().withMessage('Registration deadline is required'),
  ],
  validateRequest,
  eventController.createEvent
);

router.put(
  '/:id',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    param('id').isInt({ min: 1 }).withMessage('Valid event ID is required'),
    body('status').optional().isIn(['pending', 'approved', 'rejected', 'cancelled', 'completed']),
  ],
  validateRequest,
  eventController.updateEvent
);

router.delete(
  '/:id',
  authorizeRoles('ADMIN', 'FACULTY'),
  [param('id').isInt({ min: 1 }).withMessage('Valid event ID is required')],
  validateRequest,
  eventController.deleteEvent
);

router.post(
  '/:id/register',
  authorizeRoles('STUDENT'),
  [param('id').isInt({ min: 1 }).withMessage('Valid event ID is required')],
  validateRequest,
  eventController.registerForEvent
);

router.delete(
  '/:id/register',
  authorizeRoles('STUDENT'),
  [param('id').isInt({ min: 1 }).withMessage('Valid event ID is required')],
  validateRequest,
  eventController.cancelRegistration
);

router.get(
  '/:id/registrations',
  authorizeRoles('ADMIN', 'FACULTY'),
  [param('id').isInt({ min: 1 }).withMessage('Valid event ID is required')],
  validateRequest,
  eventController.getEventRegistrations
);

router.patch(
  '/registrations/:registrationId/attendance',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    param('registrationId').isInt({ min: 1 }).withMessage('Valid registration ID is required'),
    body('attendanceStatus').isIn(['present', 'absent', 'excused']).withMessage('Invalid attendance status'),
  ],
  validateRequest,
  eventController.markAttendance
);

module.exports = router;
