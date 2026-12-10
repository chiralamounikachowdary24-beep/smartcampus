const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');
const LearningMaterial = require('../models/LearningMaterial');
const { AppError } = require('../middleware/errorMiddleware');
const { buildQueryOptions, buildCaseInsensitiveRegex } = require('../utils/queryHelper');

/**
 * Module 6 Demonstration: Callback-based fs operation
 * Reads the first `byteCount` bytes of a file into a Buffer using a Node.js callback.
 */
function inspectFileHeaderWithCallback(filePath, byteCount = 16) {
  return new Promise((resolve, reject) => {
    fs.open(filePath, 'r', (openErr, fd) => {
      if (openErr) return reject(openErr);
      const buffer = Buffer.alloc(byteCount);
      fs.read(fd, buffer, 0, byteCount, 0, (readErr, bytesRead) => {
        fs.close(fd, () => {});
        if (readErr) return reject(readErr);
        const slice = buffer.subarray(0, bytesRead);
        resolve({
          bytesRead,
          hexHeader: slice.toString('hex'),
          utf8Preview: slice.toString('utf8').replace(/[^\x20-\x7E]/g, '.'),
        });
      });
    });
  });
}

/**
 * Module 6 Demonstration: Promise / async-await fs operation
 */
async function getFileStatsAsync(filePath) {
  const stats = await fsPromises.stat(filePath);
  return {
    sizeBytes: stats.size,
    createdAt: stats.birthtime,
    modifiedAt: stats.mtime,
  };
}

async function createDocumentRecord({ file, body, user }) {
  if (!file) {
    throw new AppError('No file uploaded. Attach a file under the "file" field.', 400);
  }

  const category =
    user.role === 'STUDENT'
      ? 'student_document'
      : body.category === 'student_document'
      ? 'student_document'
      : 'learning_material';

  const doc = await LearningMaterial.create({
    title: (body.title || file.originalname).trim(),
    description: (body.description || '').trim(),
    subject: (body.subject || 'General').trim(),
    department: (body.department || 'General').trim(),
    category,
    uploadedBy: user._id,
    fileName: file.filename,
    originalName: file.originalname,
    filePath: file.path,
    fileSize: file.size,
    mimeType: file.mimetype,
  });

  // Demonstrate Buffer + Callback fs inspection on uploaded file
  const headerInfo = await inspectFileHeaderWithCallback(file.path).catch(() => null);

  return {
    document: await doc.populate('uploadedBy', 'fullName email role'),
    bufferInspection: headerInfo,
  };
}

async function listDocuments(query = {}, user) {
  const filter = {};

  if (user.role === 'STUDENT') {
    // Students see all learning materials + only their own student_documents
    filter.$or = [
      { category: 'learning_material' },
      { category: 'student_document', uploadedBy: user._id },
    ];
  }

  if (query.category && ['learning_material', 'student_document'].includes(query.category)) {
    if (user.role === 'STUDENT' && query.category === 'student_document') {
      delete filter.$or;
      filter.category = 'student_document';
      filter.uploadedBy = user._id;
    } else {
      filter.category = query.category;
    }
  }

  if (query.subject) filter.subject = buildCaseInsensitiveRegex(query.subject);
  if (query.department) filter.department = buildCaseInsensitiveRegex(query.department);

  const searchRegex = buildCaseInsensitiveRegex(query.search);
  if (searchRegex) {
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ title: searchRegex }, { description: searchRegex }, { subject: searchRegex }],
    });
  }

  const { page, limit, skip, sort } = buildQueryOptions(query, ['createdAt', 'title', 'fileSize'], 'createdAt');

  const [items, total] = await Promise.all([
    LearningMaterial.find(filter)
      .populate('uploadedBy', 'fullName email role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    LearningMaterial.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

async function getAuthorizedDocument(id, user) {
  const doc = await LearningMaterial.findById(id).populate('uploadedBy', 'fullName email role');
  if (!doc) {
    throw new AppError('Document not found.', 404);
  }

  if (
    user.role === 'STUDENT' &&
    doc.category === 'student_document' &&
    doc.uploadedBy._id.toString() !== user._id.toString()
  ) {
    throw new AppError('Access denied. You cannot access another student\'s private document.', 403);
  }

  const resolvedPath = path.resolve(doc.filePath);
  if (!fs.existsSync(resolvedPath)) {
    throw new AppError('File no longer exists on server storage.', 404);
  }

  return { doc, resolvedPath };
}

async function deleteDocument(id, user) {
  const doc = await LearningMaterial.findById(id);
  if (!doc) {
    throw new AppError('Document not found.', 404);
  }

  const isOwner = doc.uploadedBy.toString() === user._id.toString();
  if (user.role !== 'ADMIN' && !isOwner) {
    throw new AppError('Access denied. You can only delete your own uploaded files.', 403);
  }

  const resolvedPath = path.resolve(doc.filePath);
  if (fs.existsSync(resolvedPath)) {
    await fsPromises.unlink(resolvedPath);
  }

  await doc.deleteOne();
  return { deletedId: id };
}

module.exports = {
  createDocumentRecord,
  listDocuments,
  getAuthorizedDocument,
  deleteDocument,
  inspectFileHeaderWithCallback,
  getFileStatsAsync,
};
