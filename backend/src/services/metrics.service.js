const Metric = require('../models/Metric.model');
const Server = require('../models/Server.model');
const ibmCloudService = require('./ibmCloud.service');
const alertService = require('./alert.service');
const costOptimizationService = require('./costOptimization.service');
const logger = require('../utils/logger');

/**
 * metrics.service.js
 * -----------------------------------------------------------------------
 * The pipeline described in the spec, as code:
 *
 *   IBM Cloud SDK  ->  Node.js backend  ->  Formatted JSON  ->  React
 *                         |
 *                         +-> MongoDB (history for charts + recommendations)
 *                         +-> Alert service (threshold check + email)
 *                         +-> Socket.io (instant push to every connected client)
 * -----------------------------------------------------------------------
 */

/**
 * Fetches one fresh snapshot for a server, persists it, runs threshold
 * + cost-optimization analysis, and returns everything the caller needs
 * to broadcast over the socket. This is the single function both the
 * cron poller and the manual "refresh now" API route call.
 */
async function collectAndProcess(server, io) {
  const snapshot = await ibmCloudService.getSnapshot(server);

  const metric = await Metric.create({
    server: server._id,
    cpu: snapshot.cpu,
    memory: snapshot.memory,
    storage: snapshot.storage,
    network: snapshot.network,
    runningInstances: snapshot.runningInstances,
    timestamp: snapshot.timestamp,
  });

  const alertEvents = await alertService.evaluateMetricAgainstThresholds(server, snapshot);
  const recommendation = await costOptimizationService.analyzeServer(server);

  const payload = {
    server: { id: server._id, name: server.name, instanceId: server.instanceId, region: server.region },
    metric: {
      cpu: metric.cpu,
      memory: metric.memory,
      storage: metric.storage,
      network: metric.network,
      timestamp: metric.timestamp,
    },
    alerts: alertEvents.map((e) => e.alert),
    recommendation,
  };

  if (io) {
    io.to('dashboard').emit('metrics:update', payload);
    alertEvents
      .filter((e) => e.isNew)
      .forEach((e) => io.to('dashboard').emit('alert:new', e.alert));
  }

  return payload;
}

/**
 * Runs collectAndProcess for every active server. Used by the cron job
 * and the manual "poll all" endpoint. Failures on one server never stop
 * the rest from being processed.
 */
async function collectAllServers(io) {
  const servers = await Server.find();
  const results = await Promise.allSettled(servers.map((s) => collectAndProcess(s, io)));

  results.forEach((r, idx) => {
    if (r.status === 'rejected') {
      logger.error(`Metrics collection failed for ${servers[idx]?.name}: ${r.reason?.message}`);
    }
  });

  return results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
}

/**
 * Returns time-series points for charting. `range` accepts shorthand
 * like "1h", "24h", "7d" so the frontend can request different windows
 * for the same chart component.
 */
function parseRangeToMs(range = '1h') {
  const match = /^(\d+)([hdm])$/.exec(range);
  if (!match) return 60 * 60 * 1000;
  const [, amount, unit] = match;
  const unitMs = { m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return Number(amount) * unitMs[unit];
}

async function getMetricHistory(serverId, range = '1h') {
  const since = new Date(Date.now() - parseRangeToMs(range));
  return Metric.find({ server: serverId, timestamp: { $gte: since } })
    .sort({ timestamp: 1 })
    .select('cpu memory storage network timestamp -_id');
}

async function getLatestMetric(serverId) {
  return Metric.findOne({ server: serverId }).sort({ timestamp: -1 });
}

async function getFleetOverview() {
  const servers = await Server.find();
  const latestByServer = await Promise.all(
    servers.map(async (server) => ({
      server,
      latest: await getLatestMetric(server._id),
    }))
  );
  return latestByServer;
}

module.exports = {
  collectAndProcess,
  collectAllServers,
  getMetricHistory,
  getLatestMetric,
  getFleetOverview,
};
