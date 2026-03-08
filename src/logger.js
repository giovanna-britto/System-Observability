const winston = require('winston');
const env = require('./config/env');

const logger = winston.createLogger({
  level: env.logLevel,
  defaultMeta: {
    service: env.ddService,
    env: env.nodeEnv,
    version: env.appVersion
  },
  format: winston.format.combine(
    winston.format.errors({ stack: true }),
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()]
});

module.exports = logger;
