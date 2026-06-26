const ApiResponse = require('../utils/apiResponse');
const costOptimizationService = require('../services/costOptimization.service');

async function getRecommendations(req, res, next) {
  try {
    const { serverId, status } = req.query;
    const recommendations = await costOptimizationService.listRecommendations({ serverId, status });
    return ApiResponse.success(res, recommendations);
  } catch (err) {
    return next(err);
  }
}

async function updateRecommendationStatus(req, res, next) {
  try {
    const { status } = req.body; // 'applied' | 'dismissed'
    const recommendation = await costOptimizationService.setRecommendationStatus(req.params.id, status);
    if (!recommendation) return ApiResponse.error(res, 'Recommendation not found', 404);
    return ApiResponse.success(res, recommendation, `Recommendation marked as ${status}`);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getRecommendations, updateRecommendationStatus };
