const Server = require('../models/Server.model');
const ApiResponse = require('../utils/apiResponse');
const metricsService = require('../services/metrics.service');

async function getHistory(req, res, next) {
  try {
    const { serverId } = req.params;
    const { range = '1h' } = req.query;
    const history = await metricsService.getMetricHistory(serverId, range);
    return ApiResponse.success(res, history, 'OK', 200, { range, points: history.length });
  } catch (err) {
    return next(err);
  }
}

async function getLatest(req, res, next) {
  try {
    const latest = await metricsService.getLatestMetric(req.params.serverId);
    return ApiResponse.success(res, latest);
  } catch (err) {
    return next(err);
  }
}

/** Manually triggers one collection cycle for a single server (bypasses the cron cadence). */
async function refreshServer(req, res, next) {
  try {
    const server = await Server.findById(req.params.serverId);
    if (!server) return ApiResponse.error(res, 'Server not found', 404);

    const io = req.app.get('io');
    const payload = await metricsService.collectAndProcess(server, io);
    return ApiResponse.success(res, payload, 'Metrics refreshed');
  } catch (err) {
    return next(err);
  }
}

/** Manually triggers one collection cycle across the whole fleet. */
async function refreshAll(req, res, next) {
  try {
    const io = req.app.get('io');
    const results = await metricsService.collectAllServers(io);
    return ApiResponse.success(res, results, `Refreshed ${results.length} server(s)`);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getHistory, getLatest, refreshServer, refreshAll };
