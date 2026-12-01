const { Notification, NotificationTemplate, UserNotificationPreference, User } = require('../models');
const { sendEmail } = require('../config/mailer');
const env = require('../config/env');
const logger = require('../config/logger');

function renderTemplate(str, vars = {}) {
  return String(str || '').replace(/\{\{(\w+)\}\}/g, (_, key) => (vars[key] !== undefined ? String(vars[key]) : ''));
}

async function notifyUser({ userId, title, message, category = 'SYSTEM', actionUrl = null, emailTemplateKey = null, templateVars = {} }) {
  try {
    const user = await User.findByPk(userId, { include: [{ model: UserNotificationPreference, as: 'notificationPreferences' }] });
    if (!user) return null;

    const prefs = user.notificationPreferences || { inAppEnabled: true, emailEnabled: true, whatsappEnabled: false };

    let created = null;
    if (prefs.inAppEnabled !== false) {
      created = await Notification.create({
        userId,
        title,
        message,
        category,
        actionUrl,
      });
    }

    if (emailTemplateKey && prefs.emailEnabled !== false) {
      const tpl = await NotificationTemplate.findOne({ where: { templateKey: emailTemplateKey, channel: 'EMAIL', isActive: true } });
      const subject = tpl ? renderTemplate(tpl.subject, templateVars) : title;
      const body = tpl ? renderTemplate(tpl.bodyTemplate, templateVars) : message;
      await sendEmail({
        to: user.email,
        subject,
        text: body,
        html: `<div style="font-family:Inter,Arial,sans-serif;padding:24px;color:#0F172A"><h2>${subject}</h2><p>${body}</p><hr/><small>TechX ProjectHub • TechXSolutions Academy</small></div>`,
      });
    }

    if (env.whatsapp.enabled && prefs.whatsappEnabled && user.mobile) {
      logger.info(`[WhatsApp Cloud API Adapter] Configured for ${user.mobile}: ${title}`);
    }

    return created;
  } catch (err) {
    logger.warn(`Notification dispatch error: ${err.message}`);
    return null;
  }
}

module.exports = { notifyUser, renderTemplate };
