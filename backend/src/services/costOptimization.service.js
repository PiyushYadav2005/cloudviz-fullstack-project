const Metric = require('../models/Metric.model');
const Recommendation = require('../models/Recommendation.model');
const {
  IDLE_USAGE_THRESHOLD,
  OVERLOAD_USAGE_THRESHOLD,
  RECOMMENDATION_LOOKBACK_MINUTES,
  RECOMMENDATION_TYPES,
} = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * costOptimization.service.js
 * -----------------------------------------------------------------------
 * This is the "intelligent part" of CloudViz. It mirrors the rightsizing
 * heuristics real cloud providers use (AWS Compute Optimizer, GCP
 * Recommender, Azure Advisor): look at sustained average utilization
 * over a lookback window, then classify the server as idle/underused,
 * right-sized, or overloaded.
 *
 *   avg(cpu, memory) < IDLE_USAGE_THRESHOLD      -> downsize / terminate-idle
 *   avg(cpu, memory) > OVERLOAD_USAGE_THRESHOLD  -> scale up
 *   otherwise                                    -> right-sized (no action)
 * -----------------------------------------------------------------------
 */

// Simple instance-family ladder used to suggest a smaller/larger profile.
// In a real deployment this would be sourced from the IBM Cloud VPC
// instance-profile catalog via the SDK.
const INSTANCE_LADDER = [
  { name: 'bx2-2x8', vcpu: 2, ramGb: 8, hourlyCost: 0.095 },
  { name: 'bx2-4x16', vcpu: 4, ramGb: 16, hourlyCost: 0.19 },
  { name: 'bx2-8x32', vcpu: 8, ramGb: 32, hourlyCost: 0.38 },
  { name: 'bx2-16x64', vcpu: 16, ramGb: 64, hourlyCost: 0.76 },
  { name: 'bx2-32x128', vcpu: 32, ramGb: 128, hourlyCost: 1.52 },
];

function stepInstance(currentName, direction) {
  const idx = INSTANCE_LADDER.findIndex((i) => i.name === currentName);
  if (idx === -1) return null;
  const targetIdx = direction === 'down' ? idx - 1 : idx + 1;
  return INSTANCE_LADDER[targetIdx] || null;
}

async function getAverageUsage(serverId, windowMinutes) {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000);

  const [agg] = await Metric.aggregate([
    { $match: { server: serverId, timestamp: { $gte: since } } },
    {
      $group: {
        _id: null,
        avgCpu: { $avg: '$cpu' },
        avgMemory: { $avg: '$memory' },
        avgStorage: { $avg: '$storage' },
        avgNetwork: { $avg: '$network' },
        samples: { $sum: 1 },
      },
    },
  ]);

  return agg || null;
}

/**
 * Runs the rightsizing analysis for a single server and writes (or
 * updates) its current open Recommendation. Returns null if there
 * isn't enough metric history yet to form a confident recommendation.
 */
async function analyzeServer(server) {
  const windowMinutes = RECOMMENDATION_LOOKBACK_MINUTES;
  const usage = await getAverageUsage(server._id, windowMinutes);

  // Require a minimum sample count so a single noisy reading right after
  // a server is added doesn't trigger a premature recommendation.
  if (!usage || usage.samples < 3) return null;

  const avgCpu = Math.round(usage.avgCpu * 10) / 10;
  const avgMemory = Math.round(usage.avgMemory * 10) / 10;
  const combinedAvg = (avgCpu + avgMemory) / 2;

  let payload = null;

  if (combinedAvg <= IDLE_USAGE_THRESHOLD) {
    const smaller = stepInstance(server.instanceType, 'down');
    const current = INSTANCE_LADDER.find((i) => i.name === server.instanceType);
    const monthlySavings =
      smaller && current ? Math.round((current.hourlyCost - smaller.hourlyCost) * 24 * 30) : 0;

    payload = {
      type: smaller ? RECOMMENDATION_TYPES.DOWNSIZE : RECOMMENDATION_TYPES.TERMINATE_IDLE,
      reason: smaller
        ? `Average CPU ${avgCpu}% and memory ${avgMemory}% over the last ${windowMinutes} min are well below typical workload needs. This instance is underutilized — consider moving to a smaller VM (${smaller.name}).`
        : `Average CPU ${avgCpu}% and memory ${avgMemory}% over the last ${windowMinutes} min indicate this instance is essentially idle. Consider terminating or scheduling it to run only when needed.`,
      suggestedInstanceType: smaller ? smaller.name : null,
      estimatedMonthlySavings: monthlySavings,
    };
  } else if (combinedAvg >= OVERLOAD_USAGE_THRESHOLD) {
    const bigger = stepInstance(server.instanceType, 'up');
    payload = {
      type: RECOMMENDATION_TYPES.SCALE_UP,
      reason: `Average CPU ${avgCpu}% and memory ${avgMemory}% over the last ${windowMinutes} min are sustained near capacity. Scale up${bigger ? ` to ${bigger.name}` : ''} or add an instance before performance degrades.`,
      suggestedInstanceType: bigger ? bigger.name : null,
      estimatedMonthlySavings: 0,
    };
  } else {
    payload = {
      type: RECOMMENDATION_TYPES.RIGHT_SIZED,
      reason: `Average CPU ${avgCpu}% and memory ${avgMemory}% over the last ${windowMinutes} min are within a healthy range for ${server.instanceType}. No action needed.`,
      suggestedInstanceType: null,
      estimatedMonthlySavings: 0,
    };
  }

  const recommendation = await Recommendation.findOneAndUpdate(
    { server: server._id, status: 'open' },
    {
      server: server._id,
      ...payload,
      avgCpu,
      avgMemory,
      windowMinutes,
      status: 'open',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return recommendation;
}

async function listRecommendations({ serverId, status = 'open' } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (serverId) filter.server = serverId;

  return Recommendation.find(filter)
    .populate('server', 'name instanceId region instanceType')
    .sort({ updatedAt: -1 });
}

async function setRecommendationStatus(id, status) {
  return Recommendation.findByIdAndUpdate(id, { status }, { new: true });
}

module.exports = { analyzeServer, listRecommendations, setRecommendationStatus };
