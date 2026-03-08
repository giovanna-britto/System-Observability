require('./tracer');

const app = require('./app');
const env = require('./config/env');
const logger = require('./logger');

const server = app.listen(env.port, () => {
  logger.info('server.started', {
    port: env.port,
    node_env: env.nodeEnv,
    dd_trace_enabled: env.ddTraceEnabled,
    dd_service: env.ddService,
    dd_env: env.ddEnv,
    dd_version: env.ddVersion
  });
});

process.on('unhandledRejection', (reason) => {
  logger.error('process.unhandledRejection', {
    reason: reason instanceof Error ? reason.message : reason,
    stack: reason instanceof Error ? reason.stack : undefined
  });
});

process.on('uncaughtException', (error) => {
  logger.error('process.uncaughtException', {
    error_message: error.message,
    error_stack: error.stack
  });

  server.close(() => {
    process.exit(1);
  });

  setTimeout(() => {
    process.exit(1);
  }, 5000).unref();
});
