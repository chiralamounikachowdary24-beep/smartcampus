const fs = require('fs');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const documentService = require('../services/documentService');
const { logActivity } = require('../services/activityService');

const uploadDocument = asyncHandler(async (req, res) => {
  const result = await documentService.createDocumentRecord({
    file: req.file,
    body: req.body,
    user: req.user,
  });

  await logActivity({
    userId: req.user._id,
    action: 'UPLOAD',
    module: 'Documents',
    description: `Uploaded ${result.document.category}: ${result.document.originalName} (${result.document.fileSize} bytes)`,
  });

  return sendSuccess(res, 201, 'File uploaded successfully', result);
});

const listDocuments = asyncHandler(async (req, res) => {
  const result = await documentService.listDocuments(req.query, req.user);
  return sendSuccess(res, 200, 'Documents fetched successfully', result);
});

const downloadDocument = asyncHandler(async (req, res, next) => {
  const { doc, resolvedPath } = await documentService.getAuthorizedDocument(req.params.id, req.user);

  res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${encodeURIComponent(doc.originalName)}"`
  );

  const readStream = fs.createReadStream(resolvedPath);
  readStream.on('error', (err) => {
    next(err);
  });
  readStream.pipe(res);
});

const deleteDocument = asyncHandler(async (req, res) => {
  const result = await documentService.deleteDocument(req.params.id, req.user);
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Documents',
    description: `Deleted document ${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Document deleted successfully', result);
});

module.exports = {
  uploadDocument,
  listDocuments,
  downloadDocument,
  deleteDocument,
};
