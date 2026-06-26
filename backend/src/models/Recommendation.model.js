const mongoose = require('mongoose');
const { RECOMMENDATION_TYPES } = require('../utils/constants');

const RecommendationSchema = new mongoose.Schema(
  {
    server: { type: mongoose.Schema.Types.ObjectId, ref: 'Server', required: true, index: true },
    type: { type: String, enum: Object.values(RECOMMENDATION_TYPES), required: true },
    reason: { type: String, required: true },
    avgCpu: { type: Number, required: true },
    avgMemory: { type: Number, required: true },
    suggestedInstanceType: { type: String, default: null },
    estimatedMonthlySavings: { type: Number, default: 0 }, // USD
    windowMinutes: { type: Number, required: true },
    status: {
      type: String,
      enum: ['open', 'applied', 'dismissed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

// One open recommendation per server at a time - re-analysis updates it
// instead of spamming duplicates.
RecommendationSchema.index({ server: 1, status: 1 });

module.exports = mongoose.model('Recommendation', RecommendationSchema);
