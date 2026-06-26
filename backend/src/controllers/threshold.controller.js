const Threshold = require('../models/Threshold.model');
const ApiResponse = require('../utils/apiResponse');

async function getThreshold(req, res, next) {
  try {
    const { serverId } = req.params;
    const queryId = serverId === 'global' ? null : serverId;
    let threshold = await Threshold.findOne({ server: queryId });
    if (!threshold && queryId !== null) {
      threshold = await Threshold.findOne({ server: null }); // global default fallback
    }
    return ApiResponse.success(res, threshold);
  } catch (err) {
    return next(err);
  }
}

async function upsertThreshold(req, res, next) {
  try {
    const { serverId } = req.params;
    const threshold = await Threshold.findOneAndUpdate(
      { server: serverId === 'global' ? null : serverId },
      { ...req.body, server: serverId === 'global' ? null : serverId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return ApiResponse.success(res, threshold, 'Thresholds updated');
  } catch (err) {
    return next(err);
  }
}

module.exports = { getThreshold, upsertThreshold };
