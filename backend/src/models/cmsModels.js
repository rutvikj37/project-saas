const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Testimonial = sequelize.define(
    'Testimonial',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      studentName: { type: DataTypes.STRING(150), allowNull: false, field: 'student_name' },
      collegeName: { type: DataTypes.STRING(200), allowNull: false, field: 'college_name' },
      course: { type: DataTypes.STRING(100), allowNull: true },
      city: { type: DataTypes.STRING(100), allowNull: true },
      projectTitle: { type: DataTypes.STRING(200), allowNull: true, field: 'project_title' },
      rating: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 5 },
      content: { type: DataTypes.TEXT, allowNull: false },
      isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_featured' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'testimonials' }
  );

  const Notification = sequelize.define(
    'Notification',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      title: { type: DataTypes.STRING(200), allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: false },
      category: {
        type: DataTypes.ENUM('PURCHASE', 'PAYMENT', 'CONSULTATION', 'SUPPORT', 'CERTIFICATE', 'SYSTEM'),
        allowNull: false,
        defaultValue: 'SYSTEM',
      },
      actionUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'action_url' },
      isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_read' },
      readAt: { type: DataTypes.DATE, allowNull: true, field: 'read_at' },
    },
    { tableName: 'notifications' }
  );

  const NotificationTemplate = sequelize.define(
    'NotificationTemplate',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      templateKey: { type: DataTypes.STRING(100), allowNull: false, unique: true, field: 'template_key' },
      channel: { type: DataTypes.ENUM('EMAIL', 'WHATSAPP', 'IN_APP'), allowNull: false },
      subject: { type: DataTypes.STRING(255), allowNull: true },
      bodyTemplate: { type: DataTypes.TEXT('long'), allowNull: false, field: 'body_template' },
      variablesHint: { type: DataTypes.JSON, allowNull: true, field: 'variables_hint' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'notification_templates' }
  );

  const UserNotificationPreference = sequelize.define(
    'UserNotificationPreference',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      emailEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'email_enabled' },
      whatsappEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'whatsapp_enabled' },
      inAppEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'in_app_enabled' },
      marketingOptIn: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'marketing_opt_in' },
    },
    { tableName: 'user_notification_preferences' }
  );

  const AuditLog = sequelize.define(
    'AuditLog',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      actorId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'actor_id' },
      action: { type: DataTypes.STRING(120), allowNull: false },
      entityType: { type: DataTypes.STRING(80), allowNull: false, field: 'entity_type' },
      entityId: { type: DataTypes.STRING(80), allowNull: true, field: 'entity_id' },
      metadata: { type: DataTypes.JSON, allowNull: true },
      ipAddress: { type: DataTypes.STRING(64), allowNull: true, field: 'ip_address' },
      userAgent: { type: DataTypes.STRING(500), allowNull: true, field: 'user_agent' },
    },
    { tableName: 'audit_logs' }
  );

  const WebsitePage = sequelize.define(
    'WebsitePage',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      title: { type: DataTypes.STRING(200), allowNull: false },
      pageType: { type: DataTypes.ENUM('LEGAL', 'CMS', 'FAQ'), allowNull: false, defaultValue: 'CMS', field: 'page_type' },
      content: { type: DataTypes.TEXT('long'), allowNull: false },
      structuredData: { type: DataTypes.JSON, allowNull: true, field: 'structured_data' },
      seoTitle: { type: DataTypes.STRING(200), allowNull: true, field: 'seo_title' },
      seoDescription: { type: DataTypes.STRING(500), allowNull: true, field: 'seo_description' },
      isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_published' },
      updatedBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'updated_by' },
    },
    { tableName: 'website_pages' }
  );

  const WebsiteBanner = sequelize.define(
    'WebsiteBanner',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING(200), allowNull: false },
      subtitle: { type: DataTypes.STRING(500), allowNull: true },
      ctaLabel: { type: DataTypes.STRING(80), allowNull: true, field: 'cta_label' },
      ctaUrl: { type: DataTypes.STRING(300), allowNull: true, field: 'cta_url' },
      imageUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'image_url' },
      placement: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'HOMEPAGE_HERO' },
      displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'display_order' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'website_banners' }
  );

  const Setting = sequelize.define(
    'Setting',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      settingKey: { type: DataTypes.STRING(120), allowNull: false, unique: true, field: 'setting_key' },
      settingGroup: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'GENERAL', field: 'setting_group' },
      settingValue: { type: DataTypes.TEXT('long'), allowNull: true, field: 'setting_value' },
      valueType: { type: DataTypes.ENUM('STRING', 'NUMBER', 'BOOLEAN', 'JSON'), allowNull: false, defaultValue: 'STRING', field: 'value_type' },
      isPublic: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_public' },
      description: { type: DataTypes.STRING(255), allowNull: true },
    },
    { tableName: 'settings' }
  );

  return {
    Testimonial,
    Notification,
    NotificationTemplate,
    UserNotificationPreference,
    AuditLog,
    WebsitePage,
    WebsiteBanner,
    Setting,
  };
};
