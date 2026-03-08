#!/usr/bin/env node

const axios = require('axios');
const dotenv = require('dotenv');
const { randomInt, pickRandom } = require('../src/utils/random');

dotenv.config();

const args = process.argv.slice(2);

function getArgValue(name, defaultValue) {
  const exact = args.find((arg) => arg.startsWith(`--${name}=`));
  if (!exact) {
    return defaultValue;
  }
  return exact.split('=')[1];
}

const baseURL = getArgValue('base-url', process.env.SIM_BASE_URL || 'http://localhost:3000');
const durationSeconds = Number(getArgValue('duration-seconds', process.env.SIM_DURATION_SECONDS || 180));
const rps = Number(getArgValue('rps', process.env.SIM_RPS || 3));
const timeoutMs = Number(getArgValue('timeout-ms', process.env.SIM_TIMEOUT_MS || 4000));

const client = axios.create({
  baseURL,
  timeout: timeoutMs
});

const customers = [
  { id: 'cust_1001', stage: 'lead' },
  { id: 'cust_1002', stage: 'opportunity' },
  { id: 'cust_1003', stage: 'client' },
  { id: 'cust_1004', stage: 'lead' },
  { id: 'cust_1005', stage: 'client' },
  { id: 'cust_1006', stage: 'opportunity' }
];

const endpoints = ['/transaction', '/quote', '/swap-quote'];

function buildHeaders(customer) {
  return {
    'x-customer-id': customer.id,
    'x-customer-stage': customer.stage
  };
}

function transactionPayload() {
  return {
    amount: randomInt(10, 2000),
    asset: pickRandom(['USDC', 'BTC', 'ETH', 'USDT']),
    network: pickRandom(['ethereum', 'base', 'solana'])
  };
}

function swapQuotePayload() {
  return {
    amount: randomInt(50, 3000),
    fromAsset: pickRandom(['ETH', 'USDC', 'MATIC']),
    toAsset: pickRandom(['USDT', 'BTC', 'DAI']),
    protocol: pickRandom(['fictitious-dex', 'mock-amm', 'sim-router'])
  };
}

async function fireRequest() {
  const customer = pickRandom(customers);
  const endpoint = pickRandom(endpoints);
  const headers = buildHeaders(customer);

  try {
    if (endpoint === '/transaction') {
      const response = await client.post(endpoint, transactionPayload(), { headers });
      return { endpoint, status: response.status, ok: true };
    }

    if (endpoint === '/swap-quote') {
      const response = await client.post(endpoint, swapQuotePayload(), { headers });
      return { endpoint, status: response.status, ok: true };
    }

    const response = await client.get('/quote', {
      headers,
      params: {
        amount: randomInt(20, 1500),
        fromAsset: pickRandom(['USDC', 'ETH']),
        toAsset: pickRandom(['BTC', 'USDT'])
      }
    });
    return { endpoint: '/quote', status: response.status, ok: true };
  } catch (error) {
    return {
      endpoint,
      status: error.response?.status || 0,
      ok: false,
      message: error.response?.data?.error?.message || error.message
    };
  }
}

async function run() {
  const safeRps = Number.isFinite(rps) && rps > 0 ? rps : 1;
  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 60;

  console.log(`[simulator] baseURL=${baseURL} duration=${safeDuration}s rps=${safeRps}`);

  const endTime = Date.now() + safeDuration * 1000;
  const intervalMs = Math.max(50, Math.round(1000 / safeRps));

  let total = 0;
  let success = 0;
  let failed = 0;

  while (Date.now() < endTime) {
    const result = await fireRequest();
    total += 1;

    if (result.ok) {
      success += 1;
      console.log(`[ok] ${result.endpoint} -> ${result.status}`);
    } else {
      failed += 1;
      console.log(`[fail] ${result.endpoint} -> ${result.status} (${result.message})`);
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  console.log('[simulator] finished');
  console.log(`[simulator] total=${total} success=${success} failed=${failed}`);
}

run().catch((error) => {
  console.error('[simulator] fatal', error);
  process.exit(1);
});
