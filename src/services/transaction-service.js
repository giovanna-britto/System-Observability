const { randomInt, chance } = require('../utils/random');
const sleep = require('../utils/sleep');

async function processTransaction(payload) {
  const processingDelayMs = randomInt(120, 900);
  await sleep(processingDelayMs);

  const shouldFail = chance(0.35);
  if (shouldFail) {
    const error = new Error('Transaction rejected by risk policy simulation');
    error.code = 'RISK_REJECTED';
    error.statusCode = 422;
    throw error;
  }

  return {
    transactionId: `tx_${Date.now()}_${randomInt(1000, 9999)}`,
    status: 'approved',
    amount: payload.amount,
    asset: payload.asset,
    network: payload.network || 'ethereum',
    processedAt: new Date().toISOString(),
    processingDelayMs
  };
}

async function simulateAsyncControlledError() {
  await sleep(randomInt(50, 200));
  const error = new Error('Controlled asynchronous error for observability test');
  error.code = 'ASYNC_CONTROLLED_ERROR';
  error.statusCode = 503;
  throw error;
}

module.exports = {
  processTransaction,
  simulateAsyncControlledError
};
