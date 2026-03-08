const express = require('express');
const { simulateAsyncControlledError } = require('../services/transaction-service');

const router = express.Router();

router.get('/test/handled-error', (_req, _res, next) => {
  const error = new Error('Handled test error route');
  error.statusCode = 418;
  error.publicMessage = 'This is a controlled handled error for observability testing';
  next(error);
});

router.get('/test/async-error', async (_req, _res, next) => {
  try {
    await simulateAsyncControlledError();
    return _res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

router.get('/test/unhandled-error', (_req, res) => {
  setTimeout(() => {
    throw new Error('Uncaught exception triggered by /test/unhandled-error');
  }, 10);

  res.status(202).json({
    message: 'An unhandled exception will be triggered asynchronously. Use only in local labs.',
    warning: 'This can terminate the process depending on runtime settings.'
  });
});

module.exports = router;
