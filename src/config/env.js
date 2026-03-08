const dotenv = require('dotenv');

dotenv.config();

function parseBoolean(value, defaultValue) {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function parseNumber(value, defaultValue) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseNumber(process.env.PORT, 3000),
  appVersion: process.env.APP_VERSION || '1.0.0',
  logLevel: process.env.LOG_LEVEL || 'info',

  ddTraceEnabled: parseBoolean(process.env.DD_TRACE_ENABLED, true),
  ddService: process.env.DD_SERVICE || 'observability-lab-api',
  ddEnv: process.env.DD_ENV || process.env.NODE_ENV || 'dev',
  ddVersion: process.env.DD_VERSION || process.env.APP_VERSION || '1.0.0',
  ddLogsInjection: parseBoolean(process.env.DD_LOGS_INJECTION, true),
  ddAgentHost: process.env.DD_AGENT_HOST || '127.0.0.1',
  ddTraceAgentPort: parseNumber(process.env.DD_TRACE_AGENT_PORT, 8126)
};

module.exports = env;
