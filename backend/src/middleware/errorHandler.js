const logger = require('../utils/logger');
const ApiResponse = require('../utils/apiResponse');

/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  logger.error(`${req.method} ${req.originalUrl} -> ${err.message}`);

  if (err.name === 'ValidationError') {
    return ApiResponse.error(res, err.message, 400);
  }
  if (err.name === 'CastError') {
    return ApiResponse.error(res, `Invalid identifier: ${err.value}`, 400);
  }
  if (err.code === 11000) {
    return ApiResponse.error(res, 'Duplicate value violates a unique constraint', 409);
  }

  return ApiResponse.error(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    err.statusCode || 500
  );
}

function notFound(req, res) {
  return ApiResponse.error(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

module.exports = { errorHandler, notFound };
