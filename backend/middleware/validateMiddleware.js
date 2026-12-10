const { validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

/**
 * Collects express-validator errors and returns a standardized 400 Bad Request.
 */
function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formattedErrors = result.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return sendError(res, 400, 'Validation failed', formattedErrors);
  }
  next();
}

module.exports = {
  validateRequest,
};
