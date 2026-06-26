const { IamAuthenticator } = require('ibm-cloud-sdk-core');
const logger = require('../utils/logger');

/**
 * Builds an IBM Cloud IAM authenticator from the API key in the environment.
 * This is the standard pattern across every @ibm-cloud SDK module
 * (Platform Services, Monitoring/Sysdig, VPC, etc.) - construct once,
 * reuse across every service client.
 *
 * In USE_SIMULATED_DATA mode this is never called; ibmCloud.service.js
 * short-circuits to the local simulator instead so the project runs
 * end-to-end without real IBM Cloud credentials.
 */
let cachedAuthenticator = null;

function getAuthenticator() {
  if (cachedAuthenticator) return cachedAuthenticator;

  const apiKey = process.env.IBM_CLOUD_API_KEY;
  if (!apiKey || apiKey.includes('your_ibm_cloud_api_key')) {
    logger.warn('IBM_CLOUD_API_KEY not set - falling back to simulated telemetry.');
    return null;
  }
  cachedAuthenticator = new IamAuthenticator({ apikey: apiKey });
  return cachedAuthenticator;
}

const ibmCloudConfig = {
  authenticator: null,
  region: process.env.IBM_CLOUD_REGION || 'us-south',
  accountId: process.env.IBM_CLOUD_ACCOUNT_ID || '',
  monitoringGuid: process.env.IBM_MONITORING_GUID || '',
  monitoringHost:
    process.env.IBM_MONITORING_API_HOST || 'https://us-south.monitoring.cloud.ibm.com',
  useSimulatedData: String(process.env.USE_SIMULATED_DATA).toLowerCase() !== 'false',
};

// Lazily resolve the authenticator so module import never throws when
// credentials are absent (e.g. during local dev / CI).
Object.defineProperty(ibmCloudConfig, 'authenticator', {
  get: getAuthenticator,
});

module.exports = ibmCloudConfig;
