const Alert = require('../models/Alert.model');
const Threshold = require('../models/Threshold.model');
const { ALERT_SEVERITY, ALERT_STATUS, DEFAULT_THRESHOLDS } = require('../utils/constants');
const { sendAlertEmail } = require('./email.service');
const logger = require('../utils/logger');

/**
 * Resolves the effective thresholds for a server: a per-server override
 * if one exists, otherwise the global default document, otherwise the
 * hardcoded constants as a final fallback.
 */
async function getEffectiveThresholds(serverId) {
  const serverThreshold = await Threshold.findOne({ server: serverId });
  if (serverThreshold) return serverThreshold;

  const globalThreshold = await Threshold.findOne({ server: null });
  if (globalThreshold) return globalThreshold;

  return { ...DEFAULT_THRESHOLDS, emailRecipients: [], notificationsEnabled: true };
}

function severityFor(value, threshold) {
  // Critical once usage is 10 points (or more) past the warning line.
  return value >= threshold + 10 ? ALERT_SEVERITY.CRITICAL : ALERT_SEVERITY.WARNING;
}

/**
 * Checks one metric snapshot against the server's thresholds. For every
 * breached metric: opens (or escalates) an Alert record and fires an
 * email. For metrics back under threshold: auto-resolves any active
 * alert of that type. Returns the list of alerts created/changed this
 * cycle so the socket layer can push them immediately.
 */
async function evaluateMetricAgainstThresholds(server, snapshot) {
  const thresholds = await getEffectiveThresholds(server._id);
  const events = [];

  const metrics = ['cpu', 'memory', 'storage', 'network'];

  for (const metricType of metrics) {
    const value = snapshot[metricType];
    const threshold = thresholds[metricType] ?? DEFAULT_THRESHOLDS[metricType];

    const existingActive = await Alert.findOne({
      server: server._id,
      metricType,
      status: ALERT_STATUS.ACTIVE,
    });

    if (value >= threshold) {
      const severity = severityFor(value, threshold);

      if (existingActive) {
        // Keep the active alert's value/severity current rather than
        // spamming a new row every poll cycle.
        existingActive.value = value;
        existingActive.severity = severity;
        await existingActive.save();
        events.push({ alert: existingActive, isNew: false });
      } else if (thresholds.notificationsEnabled !== false) {
        const message = `${server.name} ${metricType} usage has crossed ${threshold}% (currently ${value}%).`;
        const alert = await Alert.create({
          server: server._id,
          metricType,
          value,
          threshold,
          severity,
          message,
        });

        const emailSent = await sendAlertEmail({
          server,
          metricType,
          value,
          threshold,
          severity,
          recipients: thresholds.emailRecipients,
        });
        if (emailSent) {
          alert.emailSent = true;
          await alert.save();
        }

        events.push({ alert, isNew: true });
      }
    } else if (existingActive) {
      existingActive.status = ALERT_STATUS.RESOLVED;
      existingActive.resolvedAt = new Date();
      await existingActive.save();
      events.push({ alert: existingActive, isNew: false, resolved: true });
    }
  }

  return events;
}

async function listAlerts({ status, serverId, limit = 50 } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (serverId) filter.server = serverId;

  return Alert.find(filter)
    .populate('server', 'name instanceId region')
    .sort({ createdAt: -1 })
    .limit(limit);
}

async function resolveAlert(alertId) {
  const alert = await Alert.findById(alertId);
  if (!alert) return null;
  alert.status = ALERT_STATUS.RESOLVED;
  alert.resolvedAt = new Date();
  await alert.save();
  return alert;
}

module.exports = {
  evaluateMetricAgainstThresholds,
  getEffectiveThresholds,
  listAlerts,
  resolveAlert,
};
