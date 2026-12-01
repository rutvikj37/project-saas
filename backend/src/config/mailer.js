const nodemailer = require('nodemailer');
const env = require('./env');
const logger = require('./logger');

let transporter = null;
if (env.smtp.isConfigured) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

async function sendEmail({ to, subject, html, text }) {
  if (!transporter) {
    logger.info(`[Mailer Fallback] SMTP not configured. Would send email to=${to} subject="${subject}"`);
    return { sent: false, mode: 'unconfigured_logged' };
  }
  const info = await transporter.sendMail({
    from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
    to,
    subject,
    text,
    html,
  });
  return { sent: true, messageId: info.messageId };
}

module.exports = { sendEmail, isConfigured: env.smtp.isConfigured };
