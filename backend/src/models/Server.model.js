const mongoose = require('mongoose');
const { SERVER_STATUS } = require('../utils/constants');

const ServerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    instanceId: { type: String, required: true, unique: true },
    region: { type: String, required: true, default: 'us-south' },
    instanceType: { type: String, required: true, default: 'bx2-4x16' }, // vCPU/RAM profile
    provider: { type: String, default: 'ibm-cloud' },
    status: {
      type: String,
      enum: Object.values(SERVER_STATUS),
      default: SERVER_STATUS.RUNNING,
    },
    tags: [{ type: String }],
    hourlyCost: { type: Number, default: 0 }, // USD/hr, used for savings estimates
    isSimulated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ServerSchema.index({ region: 1, status: 1 });

module.exports = mongoose.model('Server', ServerSchema);
