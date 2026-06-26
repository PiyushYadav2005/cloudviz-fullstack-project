/**
 * Standard response envelope so every endpoint (and the React API layer
 * that consumes it) can rely on the exact same shape:
 *   { success, data, message, meta }
 */
class ApiResponse {
  static success(res, data = null, message = 'OK', statusCode = 200, meta = undefined) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      ...(meta ? { meta } : {}),
    });
  }

  static created(res, data, message = 'Resource created') {
    return ApiResponse.success(res, data, message, 201);
  }

  static error(res, message = 'Something went wrong', statusCode = 500, details = undefined) {
    return res.status(statusCode).json({
      success: false,
      message,
      ...(details ? { details } : {}),
    });
  }
}

module.exports = ApiResponse;
