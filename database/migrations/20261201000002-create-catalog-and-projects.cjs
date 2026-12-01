'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('categories', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      slug: { type: Sequelize.STRING(140), allowNull: false, unique: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      icon: { type: Sequelize.STRING(80), allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('programming_languages', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(100), allowNull: false },
      slug: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      related_technologies: { type: Sequelize.JSON, allowNull: true },
      icon: { type: Sequelize.STRING(80), allowNull: true },
      color_hex: { type: Sequelize.STRING(20), allowNull: true, defaultValue: '#2563EB' },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('projects', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      project_code: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      title: { type: Sequelize.STRING(200), allowNull: false },
      slug: { type: Sequelize.STRING(220), allowNull: false, unique: true },
      short_description: { type: Sequelize.STRING(500), allowNull: false },
      full_description: { type: Sequelize.TEXT('long'), allowNull: true },
      abstract: { type: Sequelize.TEXT('long'), allowNull: true },
      category_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'categories', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      language_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'programming_languages', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      difficulty: { type: Sequelize.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'), allowNull: false, defaultValue: 'INTERMEDIATE' },
      project_type: { type: Sequelize.ENUM('MINI', 'MAJOR', 'FINAL_YEAR'), allowNull: false, defaultValue: 'MAJOR' },
      status: { type: Sequelize.ENUM('DRAFT', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'), allowNull: false, defaultValue: 'DRAFT' },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_trending: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      thumbnail_url: { type: Sequelize.STRING(500), allowNull: true },
      architecture_diagram_url: { type: Sequelize.STRING(500), allowNull: true },
      er_diagram_url: { type: Sequelize.STRING(500), allowNull: true },
      problem_statement: { type: Sequelize.TEXT('long'), allowNull: true },
      objectives: { type: Sequelize.JSON, allowNull: true },
      key_features: { type: Sequelize.JSON, allowNull: true },
      modules: { type: Sequelize.JSON, allowNull: true },
      database_info: { type: Sequelize.TEXT, allowNull: true },
      architecture_summary: { type: Sequelize.TEXT, allowNull: true },
      hardware_requirements: { type: Sequelize.TEXT, allowNull: true },
      software_requirements: { type: Sequelize.TEXT, allowNull: true },
      installation_requirements: { type: Sequelize.TEXT, allowNull: true },
      deliverables_summary: { type: Sequelize.JSON, allowNull: true },
      documentation_info: { type: Sequelize.TEXT, allowNull: true },
      ppt_info: { type: Sequelize.TEXT, allowNull: true },
      source_code_info: { type: Sequelize.TEXT, allowNull: true },
      demo_available: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sales_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      view_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      seo_title: { type: Sequelize.STRING(200), allowNull: true },
      seo_description: { type: Sequelize.STRING(500), allowNull: true },
      seo_keywords: { type: Sequelize.STRING(500), allowNull: true },
      og_image_url: { type: Sequelize.STRING(500), allowNull: true },
      created_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex('projects', ['status', 'project_type', 'is_featured']);
    await queryInterface.addIndex('projects', ['category_id', 'language_id']);

    await queryInterface.createTable('project_technologies', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      layer: { type: Sequelize.ENUM('FRONTEND', 'BACKEND', 'DATABASE', 'FRAMEWORK', 'LIBRARY', 'TOOL'), allowNull: false },
      name: { type: Sequelize.STRING(100), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('project_technologies', ['project_id', 'layer']);

    await queryInterface.createTable('project_images', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      image_url: { type: Sequelize.STRING(500), allowNull: false },
      caption: { type: Sequelize.STRING(255), allowNull: true },
      image_type: { type: Sequelize.ENUM('SCREENSHOT', 'ARCHITECTURE', 'ER_DIAGRAM', 'BANNER'), allowNull: false, defaultValue: 'SCREENSHOT' },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('project_videos', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(200), allowNull: false },
      video_url: { type: Sequelize.STRING(500), allowNull: false },
      thumbnail_url: { type: Sequelize.STRING(500), allowNull: true },
      duration_seconds: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      is_primary: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('project_files', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      file_category: {
        type: Sequelize.ENUM(
          'SOURCE_CODE',
          'DATABASE_SQL',
          'PPT',
          'ABSTRACT_PDF',
          'DOCUMENTATION_PDF',
          'INSTALLATION_GUIDE',
          'README',
          'ARCHITECTURE_DIAGRAM',
          'ADDITIONAL_RESOURCE'
        ),
        allowNull: false,
      },
      file_name: { type: Sequelize.STRING(255), allowNull: false },
      storage_key: { type: Sequelize.STRING(500), allowNull: false },
      storage_driver: { type: Sequelize.ENUM('local', 's3'), allowNull: false, defaultValue: 'local' },
      mime_type: { type: Sequelize.STRING(120), allowNull: false },
      file_size_bytes: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0 },
      version: { type: Sequelize.STRING(40), allowNull: false, defaultValue: '1.0.0' },
      min_package_tier: { type: Sequelize.ENUM('BASIC', 'GUIDED', 'PREMIUM'), allowNull: false, defaultValue: 'BASIC' },
      is_demo_asset: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      max_downloads: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('project_files', ['project_id', 'min_package_tier', 'is_active']);

    await queryInterface.createTable('project_packages', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      tier: { type: Sequelize.ENUM('BASIC', 'GUIDED', 'PREMIUM'), allowNull: false },
      name: { type: Sequelize.STRING(100), allowNull: false },
      tagline: { type: Sequelize.STRING(255), allowNull: true },
      price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      discount_price: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      included_consultations: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      support_days: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 7 },
      certificate_eligible: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      exclusions: { type: Sequelize.JSON, allowNull: true },
      is_popular: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addConstraint('project_packages', {
      fields: ['project_id', 'tier'],
      type: 'unique',
      name: 'uq_project_packages_project_tier',
    });

    await queryInterface.createTable('package_features', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      package_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'project_packages', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      feature_text: { type: Sequelize.STRING(255), allowNull: false },
      is_included: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('package_features');
    await queryInterface.dropTable('project_packages');
    await queryInterface.dropTable('project_files');
    await queryInterface.dropTable('project_videos');
    await queryInterface.dropTable('project_images');
    await queryInterface.dropTable('project_technologies');
    await queryInterface.dropTable('projects');
    await queryInterface.dropTable('programming_languages');
    await queryInterface.dropTable('categories');
  },
};
