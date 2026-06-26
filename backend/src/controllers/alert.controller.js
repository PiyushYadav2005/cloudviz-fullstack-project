const ApiResponse = require('../utils/apiResponse');
const alertService = require('../services/alert.service');

async function getAlerts(req, res, next) {
  try {
    const { status, serverId, limit } = req.query;
    const alerts = await alertService.listAlerts({ status, serverId, limit: Number(limit) || 50 });
    return ApiResponse.success(res, alerts);
  } catch (err) {
    return next(err);
  }
}

async function resolveAlertById(req, res, next) {
  try {
    const alert = await alertService.resolveAlert(req.params.id);
    if (!alert) return ApiResponse.error(res, 'Alert not found', 404);
    return ApiResponse.success(res, alert, 'Alert marked as resolved');
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAlerts, resolveAlertById };
