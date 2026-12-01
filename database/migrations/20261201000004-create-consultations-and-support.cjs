'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('consultation_slots', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      slot_date: { type: Sequelize.DATEONLY, allowNull: false },
      start_time: { type: Sequelize.TIME, allowNull: false },
      end_time: { type: Sequelize.TIME, allowNull: false },
      duration_minutes: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 45 },
      assigned_admin_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      consultation_fee: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 499.00 },
      max_bookings: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      booked_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('consultation_slots', ['slot_date', 'is_active']);

    await queryInterface.createTable('consultations', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      booking_code: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      visitor_name: { type: Sequelize.STRING(150), allowNull: false },
      visitor_email: { type: Sequelize.STRING(180), allowNull: false },
      visitor_mobile: { type: Sequelize.STRING(20), allowNull: false },
      college_name: { type: Sequelize.STRING(255), allowNull: true },
      course: { type: Sequelize.STRING(100), allowNull: true },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'projects', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      language_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'programming_languages', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      slot_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'consultation_slots', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      order_item_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'order_items', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      order_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'orders', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      consultation_type: {
        type: Sequelize.ENUM(
          'PROJECT_EXPLANATION',
          'SOURCE_CODE_WALKTHROUGH',
          'PROJECT_INSTALLATION',
          'DATABASE_EXPLANATION',
          'TECHNICAL_ISSUE_ASSISTANCE',
          'CUSTOMIZATION_GUIDANCE',
          'VIVA_PREPARATION'
        ),
        allowNull: false,
      },
      billing_mode: { type: Sequelize.ENUM('PAID', 'FREE', 'PACKAGE_INCLUDED'), allowNull: false, defaultValue: 'PAID' },
      charge_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0.00 },
      payment_status: { type: Sequelize.ENUM('NOT_REQUIRED', 'PENDING', 'PAID', 'REFUNDED'), allowNull: false, defaultValue: 'PENDING' },
      preferred_date: { type: Sequelize.DATEONLY, allowNull: false },
      preferred_time: { type: Sequelize.STRING(30), allowNull: false },
      duration_minutes: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 45 },
      message: { type: Sequelize.TEXT, allowNull: true },
      status: {
        type: Sequelize.ENUM('PENDING', 'CONFIRMED', 'ASSIGNED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      meeting_url: { type: Sequelize.STRING(500), allowNull: true },
      internal_notes: { type: Sequelize.TEXT, allowNull: true },
      student_feedback: { type: Sequelize.TEXT, allowNull: true },
      student_rating: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      reschedule_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex('consultations', ['user_id', 'status']);
    await queryInterface.addIndex('consultations', ['preferred_date', 'status']);

    await queryInterface.createTable('consultation_assignments', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      consultation_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'consultations', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      admin_user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      assigned_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      notes: { type: Sequelize.TEXT, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('support_tickets', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      ticket_number: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      project_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'projects', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      category: {
        type: Sequelize.ENUM('PAYMENT', 'PROJECT_DOWNLOAD', 'SOURCE_CODE', 'DOCUMENTATION', 'PPT', 'INSTALLATION', 'CONSULTATION', 'OTHER'),
        allowNull: false,
      },
      subject: { type: Sequelize.STRING(255), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      priority: { type: Sequelize.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'), allowNull: false, defaultValue: 'MEDIUM' },
      status: {
        type: Sequelize.ENUM('OPEN', 'IN_PROGRESS', 'WAITING_FOR_STUDENT', 'RESOLVED', 'CLOSED'),
        allowNull: false,
        defaultValue: 'OPEN',
      },
      assigned_admin_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      resolved_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex('support_tickets', ['user_id', 'status']);

    await queryInterface.createTable('support_messages', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      ticket_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'support_tickets', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      sender_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      sender_role: { type: Sequelize.ENUM('STUDENT', 'ADMIN'), allowNull: false },
      message: { type: Sequelize.TEXT, allowNull: false },
      is_internal_note: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('support_attachments', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      ticket_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'support_tickets', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      message_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'support_messages', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      file_name: { type: Sequelize.STRING(255), allowNull: false },
      storage_key: { type: Sequelize.STRING(500), allowNull: false },
      mime_type: { type: Sequelize.STRING(120), allowNull: false },
      file_size_bytes: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('support_attachments');
    await queryInterface.dropTable('support_messages');
    await queryInterface.dropTable('support_tickets');
    await queryInterface.dropTable('consultation_assignments');
    await queryInterface.dropTable('consultations');
    await queryInterface.dropTable('consultation_slots');
  },
};
