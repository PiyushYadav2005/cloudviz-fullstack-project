const mongoose = require('mongoose');
const { DEFAULT_THRESHOLDS } = require('../utils/constants');

const ThresholdSchema = new mongoose.Schema(
  {
    // null `server` = global default applied to any server without its own override
    server: { type: mongoose.Schema.Types.ObjectId, ref: 'Server', default: null, index: true },
    cpu: { type: Number, default: DEFAULT_THRESHOLDS.cpu },
    memory: { type: Number, default: DEFAULT_THRESHOLDS.memory },
    storage: { type: Number, default: DEFAULT_THRESHOLDS.storage },
    network: { type: Number, default: DEFAULT_THRESHOLDS.network },
    emailRecipients: [{ type: String }],
    notificationsEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Threshold', ThresholdSchema);
