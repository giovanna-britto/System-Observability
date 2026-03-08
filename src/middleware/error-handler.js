const logger = require('../logger');

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;

  logger.error('request.error', {
    request_id: req.context?.requestId,
    method: req.method,
    route: req.route?.path || req.path,
    url: req.originalUrl,
    status_code: statusCode,
    customer_id: req.context?.customerId,
    customer_stage: req.context?.customerStage,
    error_name: err.name,
    error_message: err.message,
    error_stack: err.stack
  });

  res.status(statusCode).json({
    error: {
      message: err.publicMessage || 'Internal server error',
      request_id: req.context?.requestId
    }
  });
}

module.exports = errorHandler;
