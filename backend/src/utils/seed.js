/**
 * Seeds a handful of demo servers so the dashboard isn't empty on first
 * run. Safe to re-run - it skips servers that already exist by instanceId.
 * Usage: npm run seed
 */
require('dotenv').config();
const connectDB = require('../config/db');
const Server = require('../models/Server.model');
const Threshold = require('../models/Threshold.model');
const logger = require('./logger');

const DEMO_SERVERS = [
  {
    name: 'web-prod-01',
    instanceId: 'ibm-vsi-web-prod-01',
    region: 'us-south',
    instanceType: 'bx2-4x16',
    hourlyCost: 0.19,
    tags: ['production', 'web', 'steady'],
  },
  {
    name: 'checkout-api',
    instanceId: 'ibm-vsi-checkout-api',
    region: 'us-south',
    instanceType: 'bx2-8x32',
    hourlyCost: 0.38,
    tags: ['production', 'api', 'bursty'],
  },
  {
    name: 'analytics-worker',
    instanceId: 'ibm-vsi-analytics-worker',
    region: 'eu-de',
    instanceType: 'bx2-4x16',
    hourlyCost: 0.19,
    tags: ['batch', 'idle'],
  },
  {
    name: 'staging-app',
    instanceId: 'ibm-vsi-staging-app',
    region: 'eu-gb',
    instanceType: 'bx2-2x8',
    hourlyCost: 0.095,
    tags: ['staging', 'idle'],
  },
];

async function seed() {
  await connectDB();

  for (const def of DEMO_SERVERS) {
    const existing = await Server.findOne({ instanceId: def.instanceId });
    if (existing) {
      logger.info(`Skip (exists): ${def.name}`);
      continue;
    }
    await Server.create(def);
    logger.info(`Created demo server: ${def.name}`);
  }

  const globalThreshold = await Threshold.findOne({ server: null });
  if (!globalThreshold) {
    await Threshold.create({ server: null, emailRecipients: [process.env.ALERT_EMAIL_TO].filter(Boolean) });
    logger.info('Created global default threshold');
  }

  logger.info('Seed complete.');
  process.exit(0);
}

seed().catch((err) => {
  logger.error(`Seed failed: ${err.message}`);
  process.exit(1);
});
