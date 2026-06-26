const { getTransporter } = require('../config/email.config');
const logger = require('../utils/logger');

function buildAlertEmail({ server, metricType, value, threshold, severity }) {
  const subject = `${severity === 'critical' ? '🔴 CRITICAL' : '⚠️ WARNING'} - ${server.name} ${metricType.toUpperCase()} at ${value}%`;

  const text =
    `Warning!\n` +
    `${server.name} (${server.instanceId}) ${metricType} usage has crossed ${threshold}%.\n` +
    `Current value: ${value}%\n` +
    `Region: ${server.region}\n` +
    `Time: ${new Date().toLocaleString()}\n\n` +
    `Immediate action recommended.`;

  const html = `
    <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width: 480px;">
      <div style="background:${severity === 'critical' ? '#FF4757' : '#F5A623'};color:#fff;padding:16px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;font-size:16px;">${severity === 'critical' ? 'Critical Alert' : 'Warning Alert'}</h2>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;padding:20px;border-radius:0 0 8px 8px;">
        <p style="margin-top:0;">Server <strong>${server.name}</strong> (<code>${server.instanceId}</code>) in <strong>${server.region}</strong> has crossed its ${metricType} threshold.</p>
        <table style="width:100%;border-collapse:collapse;margin:12px 0;">
          <tr><td style="padding:6px 0;color:#64748b;">Metric</td><td style="padding:6px 0;font-weight:600;">${metricType.toUpperCase()}</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Current value</td><td style="padding:6px 0;font-weight:600;">${value}%</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Threshold</td><td style="padding:6px 0;font-weight:600;">${threshold}%</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Time</td><td style="padding:6px 0;">${new Date().toLocaleString()}</td></tr>
        </table>
        <p style="color:#64748b;font-size:13px;">Immediate action recommended. Open the CloudViz dashboard to view trends and scaling recommendations.</p>
      </div>
    </div>`;

  return { subject, text, html };
}

/**
 * Sends an alert email. Resolves to false (without throwing) if SMTP
 * is not configured or delivery fails, so the request/poller pipeline
 * never breaks because of an email problem.
 */
async function sendAlertEmail(alertContext) {
  const transporter = getTransporter();
  if (!transporter) return false;

  const recipients =
    alertContext.recipients?.length > 0
      ? alertContext.recipients
      : [process.env.ALERT_EMAIL_TO].filter(Boolean);

  if (recipients.length === 0) {
    logger.warn('No alert recipients configured - skipping email send.');
    return false;
  }

  const { subject, text, html } = buildAlertEmail(alertContext);

  try {
    await transporter.sendMail({
      from: process.env.ALERT_EMAIL_FROM || 'CloudViz Alerts <alerts@cloudviz.io>',
      to: recipients.join(','),
      subject,
      text,
      html,
    });
    logger.info(`Alert email sent for ${alertContext.server.name} (${alertContext.metricType})`);
    return true;
  } catch (err) {
    logger.error(`Failed to send alert email: ${err.message}`);
    return false;
  }
}

module.exports = { sendAlertEmail };
