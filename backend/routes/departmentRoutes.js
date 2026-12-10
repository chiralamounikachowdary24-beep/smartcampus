const express = require('express');
const { body, param } = require('express-validator');
const departmentController = require('../controllers/departmentController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const deptValidation = [
  body('department_name').trim().notEmpty().withMessage('Department name is required'),
  body('department_code')
    .trim()
    .notEmpty()
    .withMessage('Department code is required')
    .isLength({ min: 2, max: 10 })
    .withMessage('Department code must be 2-10 characters'),
  body('description').optional().trim(),
];

router.get('/', departmentController.listDepartments);

router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN'),
  deptValidation,
  validateRequest,
  departmentController.createDepartment
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  [param('id').isInt({ min: 1 }).withMessage('Valid department ID is required')],
  validateRequest,
  departmentController.updateDepartment
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  [param('id').isInt({ min: 1 }).withMessage('Valid department ID is required')],
  validateRequest,
  departmentController.deleteDepartment
);

module.exports = router;
