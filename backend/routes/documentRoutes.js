const express = require('express');
const { param } = require('express-validator');
const documentController = require('../controllers/documentController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { uploadSingleDocument } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', documentController.listDocuments);
router.post('/upload', uploadSingleDocument, documentController.uploadDocument);

router.get(
  '/:id/download',
  [param('id').isMongoId().withMessage('Invalid document ID')],
  validateRequest,
  documentController.downloadDocument
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid document ID')],
  validateRequest,
  documentController.deleteDocument
);

module.exports = router;
