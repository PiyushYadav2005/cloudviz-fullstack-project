const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter = null;

/**
 * Lazily creates (and caches) the Nodemailer transporter.
 * Returns null if SMTP credentials are not configured, so the rest of
 * the app can degrade gracefully (alerts still get stored in MongoDB
 * and pushed over the socket even if email delivery is unavailable).
 */
function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || SMTP_PASS.includes('your_app_password')) {
    logger.warn('SMTP credentials not configured - email alerts are disabled.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  return transporter;
}

module.exports = { getTransporter };
