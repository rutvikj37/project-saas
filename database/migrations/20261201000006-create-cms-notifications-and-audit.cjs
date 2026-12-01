'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('testimonials', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      student_name: { type: Sequelize.STRING(150), allowNull: false },
      college_name: { type: Sequelize.STRING(200), allowNull: false },
      course: { type: Sequelize.STRING(100), allowNull: true },
      city: { type: Sequelize.STRING(100), allowNull: true },
      project_title: { type: Sequelize.STRING(200), allowNull: true },
      rating: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 5 },
      content: { type: Sequelize.TEXT, allowNull: false },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('notifications', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(200), allowNull: false },
      message: { type: Sequelize.TEXT, allowNull: false },
      category: {
        type: Sequelize.ENUM('PURCHASE', 'PAYMENT', 'CONSULTATION', 'SUPPORT', 'CERTIFICATE', 'SYSTEM'),
        allowNull: false,
        defaultValue: 'SYSTEM',
      },
      action_url: { type: Sequelize.STRING(500), allowNull: true },
      is_read: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      read_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('notifications', ['user_id', 'is_read']);

    await queryInterface.createTable('notification_templates', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      template_key: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      channel: { type: Sequelize.ENUM('EMAIL', 'WHATSAPP', 'IN_APP'), allowNull: false },
      subject: { type: Sequelize.STRING(255), allowNull: true },
      body_template: { type: Sequelize.TEXT('long'), allowNull: false },
      variables_hint: { type: Sequelize.JSON, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('user_notification_preferences', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        unique: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      email_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      whatsapp_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      in_app_enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      marketing_opt_in: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('audit_logs', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      actor_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      action: { type: Sequelize.STRING(120), allowNull: false },
      entity_type: { type: Sequelize.STRING(80), allowNull: false },
      entity_id: { type: Sequelize.STRING(80), allowNull: true },
      metadata: { type: Sequelize.JSON, allowNull: true },
      ip_address: { type: Sequelize.STRING(64), allowNull: true },
      user_agent: { type: Sequelize.STRING(500), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('audit_logs', ['actor_id', 'entity_type']);
    await queryInterface.addIndex('audit_logs', ['created_at']);

    await queryInterface.createTable('website_pages', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      slug: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      title: { type: Sequelize.STRING(200), allowNull: false },
      page_type: { type: Sequelize.ENUM('LEGAL', 'CMS', 'FAQ'), allowNull: false, defaultValue: 'CMS' },
      content: { type: Sequelize.TEXT('long'), allowNull: false },
      structured_data: { type: Sequelize.JSON, allowNull: true },
      seo_title: { type: Sequelize.STRING(200), allowNull: true },
      seo_description: { type: Sequelize.STRING(500), allowNull: true },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      updated_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('website_banners', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(200), allowNull: false },
      subtitle: { type: Sequelize.STRING(500), allowNull: true },
      cta_label: { type: Sequelize.STRING(80), allowNull: true },
      cta_url: { type: Sequelize.STRING(300), allowNull: true },
      image_url: { type: Sequelize.STRING(500), allowNull: true },
      placement: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'HOMEPAGE_HERO' },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('settings', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      setting_key: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      setting_group: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'GENERAL' },
      setting_value: { type: Sequelize.TEXT('long'), allowNull: true },
      value_type: { type: Sequelize.ENUM('STRING', 'NUMBER', 'BOOLEAN', 'JSON'), allowNull: false, defaultValue: 'STRING' },
      is_public: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      description: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('settings');
    await queryInterface.dropTable('website_banners');
    await queryInterface.dropTable('website_pages');
    await queryInterface.dropTable('audit_logs');
    await queryInterface.dropTable('user_notification_preferences');
    await queryInterface.dropTable('notification_templates');
    await queryInterface.dropTable('notifications');
    await queryInterface.dropTable('testimonials');
  },
};
