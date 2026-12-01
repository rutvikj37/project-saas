'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('download_logs', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      order_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'orders', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      order_item_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'order_items', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      file_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'project_files', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      download_type: { type: Sequelize.ENUM('SINGLE_FILE', 'BUNDLE_ZIP'), allowNull: false, defaultValue: 'SINGLE_FILE' },
      ip_address: { type: Sequelize.STRING(64), allowNull: true },
      user_agent: { type: Sequelize.STRING(500), allowNull: true },
      downloaded_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('download_logs', ['user_id', 'project_id']);
    await queryInterface.addIndex('download_logs', ['order_item_id', 'file_id']);

    await queryInterface.createTable('certificates', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      certificate_code: { type: Sequelize.STRING(60), allowNull: false, unique: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'projects', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      order_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'orders', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      consultation_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'consultations', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      certificate_type: {
        type: Sequelize.ENUM(
          'PROJECT_EXPLANATION_CONSULTATION',
          'PROJECT_ASSISTANCE_COMPLETION',
          'SERVICE_COMPLETION'
        ),
        allowNull: false,
      },
      student_name_snapshot: { type: Sequelize.STRING(150), allowNull: false },
      project_name_snapshot: { type: Sequelize.STRING(200), allowNull: false },
      service_completed_label: { type: Sequelize.STRING(255), allowNull: false },
      company_name: { type: Sequelize.STRING(200), allowNull: false, defaultValue: 'TechXSolutions Academy' },
      authorized_signatory: { type: Sequelize.STRING(150), allowNull: false, defaultValue: 'Director, TechXSolutions Academy' },
      disclaimer_text: {
        type: Sequelize.STRING(500),
        allowNull: false,
        defaultValue: 'Company-issued service completion certificate by TechXSolutions Academy. Not a university or government-accredited academic qualification.',
      },
      status: { type: Sequelize.ENUM('PENDING_APPROVAL', 'ISSUED', 'REVOKED', 'REISSUED'), allowNull: false, defaultValue: 'ISSUED' },
      issue_date: { type: Sequelize.DATEONLY, allowNull: false },
      revoked_reason: { type: Sequelize.STRING(500), allowNull: true },
      approved_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      pdf_storage_key: { type: Sequelize.STRING(500), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex('certificates', ['user_id', 'status']);

    await queryInterface.createTable('certificate_verifications', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      certificate_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'certificates', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      verified_ip: { type: Sequelize.STRING(64), allowNull: true },
      user_agent: { type: Sequelize.STRING(500), allowNull: true },
      verification_result: { type: Sequelize.ENUM('VALID', 'REVOKED', 'NOT_FOUND'), allowNull: false },
      verified_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('certificate_verifications');
    await queryInterface.dropTable('certificates');
    await queryInterface.dropTable('download_logs');
  },
};
