const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ConsultationSlot = sequelize.define(
    'ConsultationSlot',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      slotDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'slot_date' },
      startTime: { type: DataTypes.TIME, allowNull: false, field: 'start_time' },
      endTime: { type: DataTypes.TIME, allowNull: false, field: 'end_time' },
      durationMinutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 45, field: 'duration_minutes' },
      assignedAdminId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'assigned_admin_id' },
      consultationFee: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 499.0, field: 'consultation_fee' },
      maxBookings: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1, field: 'max_bookings' },
      bookedCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'booked_count' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'consultation_slots' }
  );

  const Consultation = sequelize.define(
    'Consultation',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      bookingCode: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'booking_code' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'user_id' },
      visitorName: { type: DataTypes.STRING(150), allowNull: false, field: 'visitor_name' },
      visitorEmail: { type: DataTypes.STRING(180), allowNull: false, field: 'visitor_email' },
      visitorMobile: { type: DataTypes.STRING(20), allowNull: false, field: 'visitor_mobile' },
      collegeName: { type: DataTypes.STRING(255), allowNull: true, field: 'college_name' },
      course: { type: DataTypes.STRING(100), allowNull: true },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'project_id' },
      languageId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'language_id' },
      slotId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'slot_id' },
      orderItemId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'order_item_id' },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'order_id' },
      consultationType: {
        type: DataTypes.ENUM(
          'PROJECT_EXPLANATION',
          'SOURCE_CODE_WALKTHROUGH',
          'PROJECT_INSTALLATION',
          'DATABASE_EXPLANATION',
          'TECHNICAL_ISSUE_ASSISTANCE',
          'CUSTOMIZATION_GUIDANCE',
          'VIVA_PREPARATION'
        ),
        allowNull: false,
        field: 'consultation_type',
      },
      billingMode: { type: DataTypes.ENUM('PAID', 'FREE', 'PACKAGE_INCLUDED'), allowNull: false, defaultValue: 'PAID', field: 'billing_mode' },
      chargeAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'charge_amount' },
      paymentStatus: { type: DataTypes.ENUM('NOT_REQUIRED', 'PENDING', 'PAID', 'REFUNDED'), allowNull: false, defaultValue: 'PENDING', field: 'payment_status' },
      preferredDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'preferred_date' },
      preferredTime: { type: DataTypes.STRING(30), allowNull: false, field: 'preferred_time' },
      durationMinutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 45, field: 'duration_minutes' },
      message: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'ASSIGNED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      meetingUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'meeting_url' },
      internalNotes: { type: DataTypes.TEXT, allowNull: true, field: 'internal_notes' },
      studentFeedback: { type: DataTypes.TEXT, allowNull: true, field: 'student_feedback' },
      studentRating: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'student_rating' },
      rescheduleCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'reschedule_count' },
      completedAt: { type: DataTypes.DATE, allowNull: true, field: 'completed_at' },
    },
    { tableName: 'consultations', paranoid: true, deletedAt: 'deleted_at' }
  );

  const ConsultationAssignment = sequelize.define(
    'ConsultationAssignment',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      consultationId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'consultation_id' },
      adminUserId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'admin_user_id' },
      assignedBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'assigned_by' },
      notes: { type: DataTypes.TEXT, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'consultation_assignments' }
  );

  const SupportTicket = sequelize.define(
    'SupportTicket',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      ticketNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'ticket_number' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'project_id' },
      category: {
        type: DataTypes.ENUM('PAYMENT', 'PROJECT_DOWNLOAD', 'SOURCE_CODE', 'DOCUMENTATION', 'PPT', 'INSTALLATION', 'CONSULTATION', 'OTHER'),
        allowNull: false,
      },
      subject: { type: DataTypes.STRING(255), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      priority: { type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'), allowNull: false, defaultValue: 'MEDIUM' },
      status: {
        type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'WAITING_FOR_STUDENT', 'RESOLVED', 'CLOSED'),
        allowNull: false,
        defaultValue: 'OPEN',
      },
      assignedAdminId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'assigned_admin_id' },
      resolvedAt: { type: DataTypes.DATE, allowNull: true, field: 'resolved_at' },
    },
    { tableName: 'support_tickets', paranoid: true, deletedAt: 'deleted_at' }
  );

  const SupportMessage = sequelize.define(
    'SupportMessage',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      ticketId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'ticket_id' },
      senderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'sender_id' },
      senderRole: { type: DataTypes.ENUM('STUDENT', 'ADMIN'), allowNull: false, field: 'sender_role' },
      message: { type: DataTypes.TEXT, allowNull: false },
      isInternalNote: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_internal_note' },
    },
    { tableName: 'support_messages' }
  );

  const SupportAttachment = sequelize.define(
    'SupportAttachment',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      ticketId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'ticket_id' },
      messageId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'message_id' },
      fileName: { type: DataTypes.STRING(255), allowNull: false, field: 'file_name' },
      storageKey: { type: DataTypes.STRING(500), allowNull: false, field: 'storage_key' },
      mimeType: { type: DataTypes.STRING(120), allowNull: false, field: 'mime_type' },
      fileSizeBytes: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0, field: 'file_size_bytes' },
    },
    { tableName: 'support_attachments' }
  );

  const DownloadLog = sequelize.define(
    'DownloadLog',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'order_id' },
      orderItemId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'order_item_id' },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      fileId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'file_id' },
      downloadType: { type: DataTypes.ENUM('SINGLE_FILE', 'BUNDLE_ZIP'), allowNull: false, defaultValue: 'SINGLE_FILE', field: 'download_type' },
      ipAddress: { type: DataTypes.STRING(64), allowNull: true, field: 'ip_address' },
      userAgent: { type: DataTypes.STRING(500), allowNull: true, field: 'user_agent' },
      downloadedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'downloaded_at' },
    },
    { tableName: 'download_logs' }
  );

  const Certificate = sequelize.define(
    'Certificate',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      certificateCode: { type: DataTypes.STRING(60), allowNull: false, unique: true, field: 'certificate_code' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'order_id' },
      consultationId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'consultation_id' },
      certificateType: {
        type: DataTypes.ENUM('PROJECT_EXPLANATION_CONSULTATION', 'PROJECT_ASSISTANCE_COMPLETION', 'SERVICE_COMPLETION'),
        allowNull: false,
        field: 'certificate_type',
      },
      studentNameSnapshot: { type: DataTypes.STRING(150), allowNull: false, field: 'student_name_snapshot' },
      projectNameSnapshot: { type: DataTypes.STRING(200), allowNull: false, field: 'project_name_snapshot' },
      serviceCompletedLabel: { type: DataTypes.STRING(255), allowNull: false, field: 'service_completed_label' },
      companyName: { type: DataTypes.STRING(200), allowNull: false, defaultValue: 'TechXSolutions Academy', field: 'company_name' },
      authorizedSignatory: { type: DataTypes.STRING(150), allowNull: false, defaultValue: 'Director, TechXSolutions Academy', field: 'authorized_signatory' },
      disclaimerText: {
        type: DataTypes.STRING(500),
        allowNull: false,
        defaultValue: 'Company-issued service completion certificate by TechXSolutions Academy. Not a university or government-accredited academic qualification.',
        field: 'disclaimer_text',
      },
      status: { type: DataTypes.ENUM('PENDING_APPROVAL', 'ISSUED', 'REVOKED', 'REISSUED'), allowNull: false, defaultValue: 'ISSUED' },
      issueDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'issue_date' },
      revokedReason: { type: DataTypes.STRING(500), allowNull: true, field: 'revoked_reason' },
      approvedBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'approved_by' },
      pdfStorageKey: { type: DataTypes.STRING(500), allowNull: true, field: 'pdf_storage_key' },
    },
    { tableName: 'certificates', paranoid: true, deletedAt: 'deleted_at' }
  );

  const CertificateVerification = sequelize.define(
    'CertificateVerification',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      certificateId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'certificate_id' },
      verifiedIp: { type: DataTypes.STRING(64), allowNull: true, field: 'verified_ip' },
      userAgent: { type: DataTypes.STRING(500), allowNull: true, field: 'user_agent' },
      verificationResult: { type: DataTypes.ENUM('VALID', 'REVOKED', 'NOT_FOUND'), allowNull: false, field: 'verification_result' },
      verifiedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'verified_at' },
    },
    { tableName: 'certificate_verifications' }
  );

  return {
    ConsultationSlot,
    Consultation,
    ConsultationAssignment,
    SupportTicket,
    SupportMessage,
    SupportAttachment,
    DownloadLog,
    Certificate,
    CertificateVerification,
  };
};
