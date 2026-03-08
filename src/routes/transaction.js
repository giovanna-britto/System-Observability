const express = require('express');
const logger = require('../logger');
const { processTransaction } = require('../services/transaction-service');

const router = express.Router();

router.post('/transaction', async (req, res, next) => {
  const payload = req.body || {};

  if (!payload.amount || !payload.asset) {
    const error = new Error('amount and asset are required');
    error.statusCode = 400;
    error.publicMessage = 'Invalid payload. Expected fields: amount, asset';
    return next(error);
  }

  try {
    const result = await processTransaction(payload);

    logger.info('transaction.approved', {
      request_id: req.context?.requestId,
      customer_id: req.context?.customerId,
      customer_stage: req.context?.customerStage,
      transaction_id: result.transactionId,
      amount: result.amount,
      asset: result.asset
    });

    return res.status(201).json({
      success: true,
      data: result,
      request_id: req.context?.requestId
    });
  } catch (error) {
    logger.warn('transaction.rejected', {
      request_id: req.context?.requestId,
      customer_id: req.context?.customerId,
      customer_stage: req.context?.customerStage,
      error_code: error.code,
      error_message: error.message,
      payload
    });

    return next(error);
  }
});

module.exports = router;
