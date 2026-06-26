const mongoose = require('mongoose');

const MetricSchema = new mongoose.Schema(
  {
    server: { type: mongoose.Schema.Types.ObjectId, ref: 'Server', required: true, index: true },
    cpu: { type: Number, required: true, min: 0, max: 100 },
    memory: { type: Number, required: true, min: 0, max: 100 },
    storage: { type: Number, required: true, min: 0, max: 100 },
    network: { type: Number, required: true, min: 0, max: 100 }, // % of provisioned bandwidth
    runningInstances: { type: Number, default: 1 },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

// Compound index powers the "latest metric per server" and time-range
// chart queries efficiently at scale.
MetricSchema.index({ server: 1, timestamp: -1 });

// TTL-style cleanup is intentionally left to a scheduled job rather than
// a Mongo TTL index, since the cost-optimization engine needs configurable
// lookback windows (60 min, 24h, 7d) rather than a single fixed expiry.

module.exports = mongoose.model('Metric', MetricSchema);
