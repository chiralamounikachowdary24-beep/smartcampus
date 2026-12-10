const express = require('express');
const { body, param } = require('express-validator');
const studentController = require('../controllers/studentController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'FACULTY'), studentController.listStudents);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Valid student ID is required')],
  validateRequest,
  studentController.getStudent
);

router.post(
  '/',
  authorizeRoles('ADMIN'),
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('password').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('year').optional().isInt({ min: 1, max: 6 }).withMessage('Year must be 1-6'),
    body('departmentId').optional({ nullable: true }).isInt({ min: 1 }),
  ],
  validateRequest,
  studentController.createStudent
);

router.put(
  '/:id',
  authorizeRoles('ADMIN', 'STUDENT'),
  [
    param('id').isInt({ min: 1 }).withMessage('Valid student ID is required'),
    body('year').optional().isInt({ min: 1, max: 6 }),
    body('status').optional().isIn(['active', 'inactive', 'graduated', 'suspended']),
  ],
  validateRequest,
  studentController.updateStudent
);

router.delete(
  '/:id',
  authorizeRoles('ADMIN'),
  [param('id').isInt({ min: 1 }).withMessage('Valid student ID is required')],
  validateRequest,
  studentController.deleteStudent
);

module.exports = router;
