const env = require('./config/env');

let tracer = null;

if (env.ddTraceEnabled) {
  try {
    tracer = require('dd-trace').init({
      service: env.ddService,
      env: env.ddEnv,
      version: env.ddVersion,
      logInjection: env.ddLogsInjection,
      hostname: env.ddAgentHost,
      port: env.ddTraceAgentPort,
      runtimeMetrics: true
    });
  } catch (error) {
    console.error('Failed to initialize dd-trace. App will continue without APM.', error.message);
  }
}

module.exports = tracer;
