const cron = require('node-cron');
const metricsService = require('../services/metrics.service');
const logger = require('../utils/logger');

let task = null;

/**
 * Starts the recurring poll job. Cadence is configurable via
 * POLL_INTERVAL_CRON (defaults to every minute) so a demo can run fast
 * while a production deployment can poll every 5 minutes to control
 * IBM Cloud Monitoring API usage.
 */
function startScheduler(io) {
  const expression = process.env.POLL_INTERVAL_CRON || '*/1 * * * *';

  if (!cron.validate(expression)) {
    logger.error(`Invalid POLL_INTERVAL_CRON expression "${expression}" - scheduler not started.`);
    return;
  }

  task = cron.schedule(expression, async () => {
    logger.debug('Scheduler tick: collecting metrics for all servers...');
    try {
      await metricsService.collectAllServers(io);
    } catch (err) {
      logger.error(`Scheduler tick failed: ${err.message}`);
    }
  });

  logger.info(`Metrics scheduler started (cron: "${expression}")`);
}

function stopScheduler() {
  if (task) task.stop();
}

module.exports = { startScheduler, stopScheduler };
