const express = require('express');

const requestContext = require('./middleware/request-context');
const requestObservability = require('./middleware/request-observability');
const errorHandler = require('./middleware/error-handler');

const healthRoutes = require('./routes/health');
const transactionRoutes = require('./routes/transaction');
const quoteRoutes = require('./routes/quote');
const testErrorRoutes = require('./routes/test-errors');

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(requestContext);
app.use(requestObservability);

app.use(healthRoutes);
app.use(transactionRoutes);
app.use(quoteRoutes);
app.use(testErrorRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      message: `Route not found: ${req.method} ${req.path}`,
      request_id: req.context?.requestId
    }
  });
});

app.use(errorHandler);

module.exports = app;
