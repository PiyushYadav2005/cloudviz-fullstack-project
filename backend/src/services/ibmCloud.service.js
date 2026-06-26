const https = require('https');
const ibmCloudConfig = require('../config/ibmCloud.config');
const logger = require('../utils/logger');

/**
 * ibmCloud.service.js
 * -----------------------------------------------------------------------
 * Single source of truth for "where do raw metrics come from".
 *
 * Two modes, controlled by USE_SIMULATED_DATA in .env:
 *
 *  1) SIMULATED (default, no IBM Cloud account required):
 *     generateSimulatedSnapshot() produces a believable random-walk per
 *     server so every other layer (alerts, charts, recommendations,
 *     email) works end-to-end out of the box for local dev / demos.
 *
 *  2) LIVE (USE_SIMULATED_DATA=false + real credentials in .env):
 *     fetchLiveSnapshot() authenticates with IamAuthenticator and calls
 *     the IBM Cloud Monitoring (Sysdig-compatible) data API to pull the
 *     latest CPU / memory / disk / network values for the configured
 *     instance GUID. Swap the metric IDs below for whatever your IBM
 *     Cloud Monitoring instance exposes.
 *
 * Every other service only ever calls `getSnapshot(server)` - it never
 * needs to know which mode is active.
 * -----------------------------------------------------------------------
 */

// In-memory cursor so the simulator does a smooth random walk instead of
// jumping wildly between calls (mirrors how real infra usage drifts).
const simulatedState = new Map();

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function randomWalk(previous, volatility, min, max) {
  const delta = (Math.random() - 0.5) * volatility;
  return clamp(Math.round((previous + delta) * 10) / 10, min, max);
}

/**
 * Generates one realistic metrics snapshot for a server, evolving smoothly
 * from its last value. New servers start from a randomized but plausible
 * baseline depending on their `profile` tag (idle / steady / bursty).
 */
function generateSimulatedSnapshot(server) {
  const key = server._id.toString();
  const profile = server.tags?.includes('bursty')
    ? 'bursty'
    : server.tags?.includes('idle')
    ? 'idle'
    : 'steady';

  const baselines = {
    idle: { cpu: 8, memory: 15, storage: 20, network: 5, volatility: 6 },
    steady: { cpu: 45, memory: 55, storage: 40, network: 30, volatility: 10 },
    bursty: { cpu: 60, memory: 60, storage: 50, network: 45, volatility: 28 },
  };

  if (!simulatedState.has(key)) {
    simulatedState.set(key, { ...baselines[profile] });
  }

  const prev = simulatedState.get(key);
  const { volatility } = baselines[profile];

  // Occasionally inject a spike to exercise the alerting pipeline,
  // mimicking the "traffic sale spike" scenario from the spec.
  const spike = Math.random() < 0.04 ? 35 : 0;

  const next = {
    cpu: randomWalk(prev.cpu + spike, volatility, 1, 99),
    memory: randomWalk(prev.memory + spike * 0.7, volatility, 1, 99),
    storage: randomWalk(prev.storage, 1.5, 1, 99), // storage drifts slowly upward
    network: randomWalk(prev.network + spike * 0.5, volatility, 1, 99),
  };

  simulatedState.set(key, next);

  return {
    ...next,
    runningInstances: 1,
    timestamp: new Date(),
    source: 'simulated',
  };
}

/**
 * Minimal HTTPS GET helper (kept dependency-free since this is the only
 * place that talks to the IBM Cloud Monitoring REST API directly).
 */
function httpsGetJson(url, headers) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers }, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, json: JSON.parse(body || '{}') });
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(8000, () => req.destroy(new Error('IBM Cloud Monitoring request timed out')));
  });
}

/**
 * Pulls a live snapshot from IBM Cloud Monitoring for one server.
 * Expects `server.instanceId` to match the resource ID tagged in IBM
 * Cloud Monitoring (Sysdig data API: /api/data).
 */
async function fetchLiveSnapshot(server) {
  const authenticator = ibmCloudConfig.authenticator;
  if (!authenticator) {
    logger.warn('No IBM Cloud authenticator available, falling back to simulated data.');
    return generateSimulatedSnapshot(server);
  }

  const token = await new Promise((resolve, reject) => {
    authenticator
      .authenticate({ headers: {} })
      .then(() => resolve(authenticator.tokenManager.tokenInfo.access_token))
      .catch(reject);
  });

  const metricsQuery = [
    'cpu.used.percent',
    'memory.used.percent',
    'fs.used.percent',
    'net.bytes.total',
  ];

  const url =
    `${ibmCloudConfig.monitoringHost}/api/data/${ibmCloudConfig.monitoringGuid}` +
    `?metrics=${metricsQuery.join(',')}&resource_id=${server.instanceId}&sampling=60`;

  const { statusCode, json } = await httpsGetJson(url, {
    Authorization: `Bearer ${token}`,
    'IBMInstanceID': ibmCloudConfig.monitoringGuid,
  });

  if (statusCode !== 200) {
    logger.error(`IBM Cloud Monitoring returned ${statusCode} for ${server.instanceId}`);
    return generateSimulatedSnapshot(server);
  }

  const latest = json?.data?.[json.data.length - 1] ?? {};
  return {
    cpu: clamp(Number(latest['cpu.used.percent']) || 0),
    memory: clamp(Number(latest['memory.used.percent']) || 0),
    storage: clamp(Number(latest['fs.used.percent']) || 0),
    network: clamp(Number(latest['net.bytes.total']) || 0),
    runningInstances: 1,
    timestamp: new Date(),
    source: 'ibm-cloud',
  };
}

/**
 * Public entry point used by metrics.service.js. Routes to simulated
 * or live data based on the USE_SIMULATED_DATA flag, with a safe
 * fallback to simulation if the live call throws.
 */
async function getSnapshot(server) {
  if (ibmCloudConfig.useSimulatedData) {
    return generateSimulatedSnapshot(server);
  }
  try {
    return await fetchLiveSnapshot(server);
  } catch (err) {
    logger.error(`IBM Cloud live fetch failed for ${server.instanceId}: ${err.message}`);
    return generateSimulatedSnapshot(server);
  }
}

module.exports = { getSnapshot, generateSimulatedSnapshot };
