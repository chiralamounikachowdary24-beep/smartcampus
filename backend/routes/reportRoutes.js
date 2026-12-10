const express = require('express');
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate);
router.use(authorizeRoles('ADMIN', 'FACULTY'));

router.get('/students', reportController.studentReport);
router.get('/events', reportController.eventReport);
router.get('/registrations', reportController.registrationReport);
router.get('/analytics', authorizeRoles('ADMIN'), reportController.analyticsOverview);
router.get('/export/students', authorizeRoles('ADMIN'), reportController.exportStudentsCsv);
router.get('/export/registrations', reportController.exportRegistrationsCsv);
router.get('/stream-demo', authorizeRoles('ADMIN'), reportController.streamDemo);

module.exports = router;
