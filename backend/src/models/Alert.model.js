const mongoose = require('mongoose');
const { METRIC_TYPES, ALERT_SEVERITY, ALERT_STATUS } = require('../utils/constants');

const AlertSchema = new mongoose.Schema(
  {
    server: { type: mongoose.Schema.Types.ObjectId, ref: 'Server', required: true, index: true },
    metricType: { type: String, enum: METRIC_TYPES, required: true },
    value: { type: Number, required: true },
    threshold: { type: Number, required: true },
    severity: {
      type: String,
      enum: Object.values(ALERT_SEVERITY),
      default: ALERT_SEVERITY.WARNING,
    },
    status: {
      type: String,
      enum: Object.values(ALERT_STATUS),
      default: ALERT_STATUS.ACTIVE,
      index: true,
    },
    message: { type: String, required: true },
    emailSent: { type: Boolean, default: false },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AlertSchema.index({ server: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', AlertSchema);
