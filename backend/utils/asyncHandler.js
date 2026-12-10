/**
 * Wraps async Express route handlers / controllers so rejected promises
 * are forwarded directly to Express centralized error middleware.
 */
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
