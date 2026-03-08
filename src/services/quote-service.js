const { randomInt, chance } = require('../utils/random');
const sleep = require('../utils/sleep');

async function getQuote(query) {
  const delayMs = randomInt(40, 220);
  await sleep(delayMs);

  if (chance(0.12)) {
    const error = new Error('Quote provider timeout simulation');
    error.code = 'QUOTE_TIMEOUT';
    error.statusCode = 504;
    throw error;
  }

  const amount = Number(query.amount || 100);
  const rate = 1 + randomInt(-30, 30) / 1000;

  return {
    quoteId: `qt_${Date.now()}_${randomInt(100, 999)}`,
    fromAsset: query.fromAsset || 'USDC',
    toAsset: query.toAsset || 'BTC',
    amount,
    estimatedOutput: Number((amount * rate).toFixed(6)),
    rate,
    latencyMs: delayMs,
    generatedAt: new Date().toISOString()
  };
}

async function getSwapQuote(payload) {
  const delayMs = randomInt(180, 700);
  await sleep(delayMs);

  if (chance(0.2)) {
    const error = new Error('Swap route unavailable simulation');
    error.code = 'SWAP_ROUTE_UNAVAILABLE';
    error.statusCode = 502;
    throw error;
  }

  const amount = Number(payload.amount || 250);
  const priceImpactPct = randomInt(1, 30) / 100;

  return {
    quoteId: `sqt_${Date.now()}_${randomInt(100, 999)}`,
    protocol: payload.protocol || 'fictitious-dex',
    fromAsset: payload.fromAsset || 'ETH',
    toAsset: payload.toAsset || 'USDT',
    amount,
    estimatedOutput: Number((amount * (1 - priceImpactPct / 100)).toFixed(6)),
    priceImpactPct,
    latencyMs: delayMs,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  getQuote,
  getSwapQuote
};
