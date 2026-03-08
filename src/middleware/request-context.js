const crypto = require('crypto');
const tracer = require('../tracer');

const VALID_STAGES = new Set(['lead', 'opportunity', 'client']);

function normalizeStage(rawStage) {
  if (!rawStage) {
    return 'unknown';
  }
  const stage = String(rawStage).toLowerCase();
  return VALID_STAGES.has(stage) ? stage : 'unknown';
}

function requestContext(req, res, next) {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  const customerId = req.headers['x-customer-id'] || 'anonymous';
  const customerStage = normalizeStage(req.headers['x-customer-stage']);

  req.context = {
    requestId,
    customerId,
    customerStage,
    startHrTime: process.hrtime.bigint()
  };

  res.setHeader('x-request-id', requestId);

  const span = tracer && tracer.scope().active();
  if (span) {
    span.setTag('request.id', requestId);
    span.setTag('customer.id', customerId);
    span.setTag('customer.stage', customerStage);
  }

  next();
}

module.exports = requestContext;
