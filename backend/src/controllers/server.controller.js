const Server = require('../models/Server.model');
const ApiResponse = require('../utils/apiResponse');
const metricsService = require('../services/metrics.service');

async function listServers(req, res, next) {
  try {
    const servers = await Server.find().sort({ createdAt: -1 });
    return ApiResponse.success(res, servers);
  } catch (err) {
    return next(err);
  }
}

async function getServer(req, res, next) {
  try {
    const server = await Server.findById(req.params.id);
    if (!server) return ApiResponse.error(res, 'Server not found', 404);
    return ApiResponse.success(res, server);
  } catch (err) {
    return next(err);
  }
}

async function createServer(req, res, next) {
  try {
    const server = await Server.create(req.body);
    return ApiResponse.created(res, server, 'Server registered for monitoring');
  } catch (err) {
    return next(err);
  }
}

async function deleteServer(req, res, next) {
  try {
    const server = await Server.findByIdAndDelete(req.params.id);
    if (!server) return ApiResponse.error(res, 'Server not found', 404);
    return ApiResponse.success(res, null, 'Server removed from monitoring');
  } catch (err) {
    return next(err);
  }
}

/** Fleet-wide snapshot: every server + its latest metric, for the dashboard grid. */
async function getOverview(req, res, next) {
  try {
    const overview = await metricsService.getFleetOverview();
    return ApiResponse.success(res, overview);
  } catch (err) {
    return next(err);
  }
}

module.exports = { listServers, getServer, createServer, deleteServer, getOverview };
