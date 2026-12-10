const fs = require('fs');
const path = require('path');
const { config } = require('../config/env');
const { sendError } = require('../utils/apiResponse');

const ERROR_LOG_PATH = config.isVercel
  ? path.join('/tmp', 'error.log')
  : path.resolve(__dirname, '..', 'logs', 'error.log');

class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

function logErrorToFile(err, req) {
  try {
    const dir = path.dirname(ERROR_LOG_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const entry = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} | ${
      err.statusCode || 500
    } | ${err.message}\n`;
    fs.appendFile(ERROR_LOG_PATH, entry, () => {});
  } catch (_) {
    // Do not crash on log write failure
  }
}

function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

function errorHandler(err, req, res, _next) {
  logErrorToFile(err, req);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for ${field}. Record already exists.`;
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
  }

  // SQLite constraint errors
  if (err.code === 'SQLITE_CONSTRAINT') {
    statusCode = 409;
    message = 'Database constraint violation (duplicate or invalid foreign key reference).';
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds the maximum allowed size (5 MB).';
    } else {
      message = err.message;
    }
  }

  if (config.nodeEnv === 'development') {
    console.error('[ErrorHandler]', err);
  }

  return sendError(res, statusCode, message, errors);
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
