const express = require('express');
const { body, param } = require('express-validator');
const facultyController = require('../controllers/facultyController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'FACULTY'), facultyController.listFaculty);

router.get(
  '/:id',
  authorizeRoles('ADMIN', 'FACULTY'),
  [param('id').isInt({ min: 1 }).withMessage('Valid faculty ID is required')],
  validateRequest,
  facultyController.getFaculty
);

router.post(
  '/',
  authorizeRoles('ADMIN'),
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('password').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('departmentId').optional({ nullable: true }).isInt({ min: 1 }),
  ],
  validateRequest,
  facultyController.createFaculty
);

router.put(
  '/:id',
  authorizeRoles('ADMIN', 'FACULTY'),
  [
    param('id').isInt({ min: 1 }).withMessage('Valid faculty ID is required'),
    body('status').optional().isIn(['active', 'inactive', 'on_leave']),
  ],
  validateRequest,
  facultyController.updateFaculty
);

router.delete(
  '/:id',
  authorizeRoles('ADMIN'),
  [param('id').isInt({ min: 1 }).withMessage('Valid faculty ID is required')],
  validateRequest,
  facultyController.deleteFaculty
);

module.exports = router;
