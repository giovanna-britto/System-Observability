const logger = require('../logger');

function requestObservability(req, res, next) {
  res.on('finish', () => {
    const startHrTime = req.context?.startHrTime || process.hrtime.bigint();
    const durationMs = Number(process.hrtime.bigint() - startHrTime) / 1e6;

    logger.info('request.completed', {
      request_id: req.context?.requestId,
      method: req.method,
      route: req.route?.path || req.path,
      url: req.originalUrl,
      status_code: res.statusCode,
      duration_ms: Number(durationMs.toFixed(2)),
      customer_id: req.context?.customerId,
      customer_stage: req.context?.customerStage,
      user_agent: req.headers['user-agent']
    });
  });

  next();
}

module.exports = requestObservability;
