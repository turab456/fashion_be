/**
 * Dispatches a standardized JSON API success response.
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Custom success narrative
 * @param {Object|Array} [data] - Target payload data
 * @param {Object} [pagination] - Optional pagination meta indices (page, limit, totalItems, totalPages)
 */
export const sendResponse = (res, statusCode, message, data = null, pagination = null) => {
  const responsePayload = {
    success: true,
    message,
  };

  if (data !== null) {
    responsePayload.data = data;
  }

  if (pagination !== null) {
    responsePayload.pagination = pagination;
  }

  return res.status(statusCode).json(responsePayload);
};

/**
 * Higher-order utility wrapping asynchronous controller actions to capture promise rejections
 * and propagate them cleanly to the global error handler middleware.
 * @param {Function} fn - Asynchronous route controller function
 */
export const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

export default {
  sendResponse,
  catchAsync
};
