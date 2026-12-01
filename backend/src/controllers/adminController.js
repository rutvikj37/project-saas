const { Op, fn, col } = require('sequelize');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const AppError = require('../utils/AppError');
const storage = require('../config/storage');
const env = require('../config/env');
const razorpayAdapter = require('../config/razorpay');
const mailer = require('../config/mailer');
const { sendSuccess, sendPaginated, asyncHandler, slugify } = require('../utils/response');
const projectService = require('../services/projectService');
const certificateService = require('../services/certificateService');
const paymentService = require('../services/paymentService');
const { notifyUser } = require('../services/notificationService');
const { recordAudit } = require('../middleware/auditLog');
const {
  sequelize,
  User,
  StudentProfile,
  AdminProfile,
  Role,
  Permission,
  UserRole,
  Category,
  ProgrammingLanguage,
  Project,
  ProjectTechnology,
  ProjectImage,
  ProjectVideo,
  ProjectFile,
  ProjectPackage,
  PackageFeature,
  Order,
  OrderItem,
  Payment,
  RefundRequest,
  Invoice,
  Consultation,
  ConsultationSlot,
  ConsultationAssignment,
  SupportTicket,
  SupportMessage,
  DownloadLog,
  Certificate,
  Coupon,
  Testimonial,
  WebsitePage,
  WebsiteBanner,
  NotificationTemplate,
  AuditLog,
  Setting,
} = require('../models');

const getDashboard = asyncHandler(async (req, res) => {
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);

  const [
    totalRevenue,
    monthlyRevenue,
    totalOrders,
    successfulPayments,
    pendingPayments,
    totalStudents,
    newStudents,
    totalProjects,
    publishedProjects,
    totalConsultations,
    pendingConsultations,
    openSupportTickets,
    certificatesIssued,
    recentOrders,
    recentStudents,
    pendingConsultationList,
    pendingSupportList,
    recentActivities,
  ] = await Promise.all([
    Order.sum('totalAmount', { where: { status: 'PAID' } }),
    Order.sum('totalAmount', { where: { status: 'PAID', paidAt: { [Op.gte]: startOfMonth } } }),
    Order.count(),
    Payment.count({ where: { status: 'CAPTURED' } }),
    Payment.count({ where: { status: 'CREATED' } }),
    User.count({ where: { roleType: 'STUDENT' } }),
    User.count({ where: { roleType: 'STUDENT', createdAt: { [Op.gte]: startOfMonth } } }),
    Project.count(),
    Project.count({ where: { status: 'PUBLISHED' } }),
    Consultation.count(),
    Consultation.count({ where: { status: 'PENDING' } }),
    SupportTicket.count({ where: { status: { [Op.in]: ['OPEN', 'IN_PROGRESS'] } } }),
    Certificate.count({ where: { status: 'ISSUED' } }),
    Order.findAll({
      include: [{ model: User, as: 'student', attributes: ['id', 'fullName', 'email'] }],
      order: [['createdAt', 'DESC']],
      limit: 6,
    }),
    User.findAll({
      where: { roleType: 'STUDENT' },
      include: [{ model: StudentProfile, as: 'studentProfile' }],
      order: [['createdAt', 'DESC']],
      limit: 6,
    }),
    Consultation.findAll({
      where: { status: { [Op.in]: ['PENDING', 'CONFIRMED', 'RESCHEDULED'] } },
      include: [{ model: Project, as: 'project', attributes: ['id', 'title'] }],
      order: [['preferredDate', 'ASC']],
      limit: 6,
    }),
    SupportTicket.findAll({
      where: { status: { [Op.in]: ['OPEN', 'IN_PROGRESS'] } },
      include: [{ model: User, as: 'student', attributes: ['id', 'fullName'] }],
      order: [['createdAt', 'DESC']],
      limit: 6,
    }),
    AuditLog.findAll({
      include: [{ model: User, as: 'actor', attributes: ['id', 'fullName', 'roleType'] }],
      order: [['createdAt', 'DESC']],
      limit: 8,
    }),
  ]);

  // Charts data
  const [salesByLangRaw, packageSalesRaw, topProjects] = await Promise.all([
    sequelize.query(
      `SELECT pl.name AS language, COALESCE(SUM(p.sales_count), 0) AS sales
       FROM programming_languages pl
       LEFT JOIN projects p ON p.language_id = pl.id AND p.deleted_at IS NULL
       GROUP BY pl.id, pl.name
       ORDER BY sales DESC LIMIT 8`,
      { type: sequelize.QueryTypes.SELECT }
    ),
    OrderItem.findAll({
      attributes: ['packageTier', [fn('COUNT', col('id')), 'count'], [fn('SUM', col('final_price')), 'revenue']],
      where: { accessGranted: true },
      group: ['packageTier'],
      raw: true,
    }),
    Project.findAll({
      attributes: ['id', 'title', 'salesCount'],
      where: { status: 'PUBLISHED' },
      order: [['salesCount', 'DESC']],
      limit: 6,
      raw: true,
    }),
  ]);

  const paidOrders = await Order.findAll({
    where: { status: 'PAID' },
    attributes: ['totalAmount', 'paidAt', 'createdAt'],
    order: [['createdAt', 'ASC']],
    raw: true,
  });

  const monthlyMap = new Map();
  for (const o of paidOrders) {
    const dt = new Date(o.paidAt || o.createdAt);
    const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
    const prev = monthlyMap.get(key) || { month: key, revenue: 0, orders: 0 };
    prev.revenue += Number(o.totalAmount);
    prev.orders += 1;
    monthlyMap.set(key, prev);
  }

  return sendSuccess(
    res,
    {
      kpis: {
        totalRevenue: Number(totalRevenue || 0),
        monthlyRevenue: Number(monthlyRevenue || 0),
        totalOrders,
        successfulPayments,
        pendingPayments,
        totalStudents,
        newStudents,
        totalProjects,
        publishedProjects,
        totalConsultations,
        pendingConsultations,
        openSupportTickets,
        certificatesIssued,
      },
      charts: {
        monthlyRevenue: Array.from(monthlyMap.values()),
        salesByLanguage: salesByLangRaw.map((r) => ({ name: r.language, sales: Number(r.sales) })),
        packageWiseSales: packageSalesRaw.map((r) => ({ tier: r.packageTier, count: Number(r.count), revenue: Number(r.revenue || 0) })),
        bestSellingProjects: topProjects.map((p) => ({ name: p.title.slice(0, 26), sales: Number(p.salesCount) })),
      },
      tables: {
        recentOrders,
        recentStudents,
        pendingConsultations: pendingConsultationList,
        pendingSupportTickets: pendingSupportList,
        recentActivities,
      },
    },
    'Admin dashboard loaded'
  );
});

// PROJECTS
const listProjects = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 20 } = req.query;
  const where = {};
  if (status) where.status = status;
  if (search) {
    where[Op.or] = [{ title: { [Op.like]: `%${search}%` } }, { projectCode: { [Op.like]: `%${search}%` } }];
  }
  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await Project.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: ProgrammingLanguage, as: 'language', attributes: ['id', 'name', 'colorHex'] },
      { model: ProjectPackage, as: 'packages', include: [{ model: PackageFeature, as: 'features' }] },
      { model: ProjectFile, as: 'files' },
      { model: ProjectTechnology, as: 'technologies' },
    ],
    distinct: true,
    order: [['createdAt', 'DESC']],
    limit: Number(limit),
    offset,
  });
  return sendPaginated(res, rows, count, page, limit, 'Admin projects fetched');
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findByPk(req.params.id, {
    include: [
      { model: Category, as: 'category' },
      { model: ProgrammingLanguage, as: 'language' },
      { model: ProjectTechnology, as: 'technologies' },
      { model: ProjectImage, as: 'images' },
      { model: ProjectVideo, as: 'videos' },
      { model: ProjectFile, as: 'files' },
      { model: ProjectPackage, as: 'packages', include: [{ model: PackageFeature, as: 'features' }] },
    ],
  });
  if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  return sendSuccess(res, project, 'Project fetched');
});

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createOrUpdateProject(req.body, null, req.user.id);
  await recordAudit({ actorId: req.user.id, action: 'PROJECT_CREATED', entityType: 'Project', entityId: project.id, req });
  return sendSuccess(res, project, 'Project created', 201);
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.createOrUpdateProject(req.body, req.params.id, req.user.id);
  await recordAudit({ actorId: req.user.id, action: 'PROJECT_UPDATED', entityType: 'Project', entityId: project.id, req });
  return sendSuccess(res, project, 'Project updated');
});

const changeProjectStatus = asyncHandler(async (req, res) => {
  const project = await Project.findByPk(req.params.id);
  if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  await project.update({ status: req.body.status });
  await recordAudit({ actorId: req.user.id, action: `PROJECT_${req.body.status}`, entityType: 'Project', entityId: project.id, req });
  return sendSuccess(res, project, `Project marked as ${req.body.status}`);
});

const duplicateProject = asyncHandler(async (req, res) => {
  const copy = await projectService.duplicateProject(req.params.id, req.user.id);
  return sendSuccess(res, copy, 'Project duplicated', 201);
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByPk(req.params.id);
  if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  await project.destroy();
  await recordAudit({ actorId: req.user.id, action: 'PROJECT_DELETED', entityType: 'Project', entityId: project.id, req });
  return sendSuccess(res, { deleted: true }, 'Project deleted');
});

const uploadProjectFile = asyncHandler(async (req, res) => {
  const project = await Project.findByPk(req.params.id);
  if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  if (!req.file) throw new AppError('File is required', 400, 'FILE_REQUIRED');

  const saved = storage.saveLocalFile(req.file.buffer, `projects/${project.slug}`, req.file.originalname);
  const record = await ProjectFile.create({
    projectId: project.id,
    fileCategory: req.body.fileCategory || 'ADDITIONAL_RESOURCE',
    fileName: req.file.originalname,
    storageKey: saved.storageKey,
    storageDriver: 'local',
    mimeType: req.file.mimetype,
    fileSizeBytes: req.file.size,
    version: req.body.version || '1.0.0',
    minPackageTier: req.body.minPackageTier || 'BASIC',
    isDemoAsset: false,
    maxDownloads: req.body.maxDownloads ? Number(req.body.maxDownloads) : 10,
  });
  await recordAudit({ actorId: req.user.id, action: 'PROJECT_FILE_UPLOADED', entityType: 'ProjectFile', entityId: record.id, req });
  return sendSuccess(res, record, 'Project file uploaded securely', 201);
});

const deleteProjectFile = asyncHandler(async (req, res) => {
  await ProjectFile.destroy({ where: { id: req.params.fileId } });
  return sendSuccess(res, { deleted: true }, 'Project file removed');
});

// CATEGORIES & LANGUAGES
const saveCategory = asyncHandler(async (req, res) => {
  const payload = { ...req.body, slug: req.body.slug || slugify(req.body.name) };
  if (req.params.id) {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) throw new AppError('Category not found', 404, 'NOT_FOUND');
    await cat.update(payload);
    return sendSuccess(res, cat, 'Category updated');
  }
  const cat = await Category.create(payload);
  return sendSuccess(res, cat, 'Category created', 201);
});

const deleteCategory = asyncHandler(async (req, res) => {
  await Category.destroy({ where: { id: req.params.id } });
  return sendSuccess(res, { deleted: true }, 'Category deleted');
});

const saveLanguage = asyncHandler(async (req, res) => {
  const payload = { ...req.body, slug: req.body.slug || slugify(req.body.name) };
  if (req.params.id) {
    const lang = await ProgrammingLanguage.findByPk(req.params.id);
    if (!lang) throw new AppError('Language not found', 404, 'NOT_FOUND');
    await lang.update(payload);
    return sendSuccess(res, lang, 'Language updated');
  }
  const lang = await ProgrammingLanguage.create(payload);
  return sendSuccess(res, lang, 'Language created', 201);
});

const deleteLanguage = asyncHandler(async (req, res) => {
  await ProgrammingLanguage.destroy({ where: { id: req.params.id } });
  return sendSuccess(res, { deleted: true }, 'Language deleted');
});

// STUDENTS
const listStudents = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 20 } = req.query;
  const where = { roleType: 'STUDENT' };
  if (status) where.status = status;
  if (search) {
    where[Op.or] = [{ fullName: { [Op.like]: `%${search}%` } }, { email: { [Op.like]: `%${search}%` } }];
  }
  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await User.findAndCountAll({
    where,
    include: [{ model: StudentProfile, as: 'studentProfile' }],
    order: [['createdAt', 'DESC']],
    limit: Number(limit),
    offset,
  });
  return sendPaginated(res, rows, count, page, limit, 'Students fetched');
});

const getStudentDetails = asyncHandler(async (req, res) => {
  const student = await User.findOne({
    where: { id: req.params.id, roleType: 'STUDENT' },
    include: [{ model: StudentProfile, as: 'studentProfile' }],
  });
  if (!student) throw new AppError('Student not found', 404, 'NOT_FOUND');

  const [orders, consultations, tickets, certificates, downloads] = await Promise.all([
    Order.findAll({ where: { userId: student.id }, include: [{ model: OrderItem, as: 'items' }], order: [['createdAt', 'DESC']] }),
    Consultation.findAll({ where: { userId: student.id }, order: [['createdAt', 'DESC']] }),
    SupportTicket.findAll({ where: { userId: student.id }, order: [['createdAt', 'DESC']] }),
    Certificate.findAll({ where: { userId: student.id }, order: [['createdAt', 'DESC']] }),
    DownloadLog.findAll({ where: { userId: student.id }, include: [{ model: Project, as: 'project', attributes: ['title'] }], limit: 20 }),
  ]);

  const totalSpent = orders.filter((o) => o.status === 'PAID').reduce((s, o) => s + Number(o.totalAmount), 0);
  return sendSuccess(res, { student, totalSpent, orders, consultations, tickets, certificates, downloads }, 'Student 360 profile');
});

const updateStudentStatus = asyncHandler(async (req, res) => {
  const student = await User.findOne({ where: { id: req.params.id, roleType: 'STUDENT' } });
  if (!student) throw new AppError('Student not found', 404, 'NOT_FOUND');
  await student.update({ status: req.body.status });
  await recordAudit({ actorId: req.user.id, action: `STUDENT_STATUS_${req.body.status}`, entityType: 'User', entityId: student.id, req });
  return sendSuccess(res, student, `Student status updated to ${req.body.status}`);
});

// ORDERS, PAYMENTS & REFUNDS
const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.findAll({
    include: [
      { model: User, as: 'student', attributes: ['id', 'fullName', 'email', 'mobile'] },
      { model: OrderItem, as: 'items' },
      { model: Payment, as: 'payments' },
      { model: Invoice, as: 'invoice' },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, orders, 'All orders fetched');
});

const listPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.findAll({
    include: [
      { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
      { model: Order, as: 'order', attributes: ['id', 'orderNumber', 'status', 'totalAmount'] },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, payments, 'Payments fetched');
});

const listRefunds = asyncHandler(async (req, res) => {
  const refunds = await RefundRequest.findAll({
    include: [
      { model: User, as: 'student', attributes: ['id', 'fullName', 'email'] },
      { model: Order, as: 'order', attributes: ['id', 'orderNumber', 'totalAmount'] },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, refunds, 'Refund requests fetched');
});

const processRefund = asyncHandler(async (req, res) => {
  const refund = await RefundRequest.findByPk(req.params.id, { include: [{ model: Order, as: 'order' }] });
  if (!refund) throw new AppError('Refund request not found', 404, 'NOT_FOUND');

  await refund.update({
    status: req.body.status,
    adminNotes: req.body.adminNotes,
    processedBy: req.user.id,
    processedAt: new Date(),
  });

  if (req.body.status === 'PROCESSED' && refund.order) {
    await refund.order.update({ status: 'REFUNDED' });
    await OrderItem.update({ accessGranted: false }, { where: { orderId: refund.order.id } });
  }
  await recordAudit({ actorId: req.user.id, action: `REFUND_${req.body.status}`, entityType: 'RefundRequest', entityId: refund.id, req });
  return sendSuccess(res, refund, 'Refund request updated');
});

// CONSULTATIONS & SLOTS
const listConsultations = asyncHandler(async (req, res) => {
  const rows = await Consultation.findAll({
    include: [
      { model: Project, as: 'project', attributes: ['id', 'title'] },
      { model: ProgrammingLanguage, as: 'language', attributes: ['id', 'name'] },
      { model: ConsultationAssignment, as: 'assignments', include: [{ model: User, as: 'adminUser', attributes: ['id', 'fullName', 'email'] }] },
    ],
    order: [['preferredDate', 'DESC'], ['createdAt', 'DESC']],
  });
  return sendSuccess(res, rows, 'Consultations fetched');
});

const updateConsultation = asyncHandler(async (req, res) => {
  const cons = await Consultation.findByPk(req.params.id);
  if (!cons) throw new AppError('Consultation not found', 404, 'NOT_FOUND');

  const updates = {};
  if (req.body.status) updates.status = req.body.status;
  if (req.body.meetingUrl !== undefined) updates.meetingUrl = req.body.meetingUrl;
  if (req.body.internalNotes !== undefined) updates.internalNotes = req.body.internalNotes;
  if (req.body.preferredDate) updates.preferredDate = req.body.preferredDate;
  if (req.body.preferredTime) updates.preferredTime = req.body.preferredTime;
  if (req.body.status === 'COMPLETED') updates.completedAt = new Date();

  await cons.update(updates);

  if (req.body.assignedAdminId) {
    await ConsultationAssignment.update({ isActive: false }, { where: { consultationId: cons.id } });
    await ConsultationAssignment.create({
      consultationId: cons.id,
      adminUserId: Number(req.body.assignedAdminId),
      assignedBy: req.user.id,
      notes: req.body.assignmentNotes || 'Assigned by Admin',
      isActive: true,
    });
    if (!req.body.status && cons.status === 'PENDING') {
      await cons.update({ status: 'ASSIGNED' });
    }
  }

  if (cons.userId) {
    await notifyUser({
      userId: cons.userId,
      title: `Consultation ${cons.bookingCode} Updated`,
      message: `Status: ${cons.status}${cons.meetingUrl ? ` | Meeting link added.` : ''}`,
      category: 'CONSULTATION',
      actionUrl: '/student/consultations',
      emailTemplateKey: cons.status === 'CONFIRMED' ? 'CONSULTATION_CONFIRMATION' : null,
      templateVars: {
        fullName: cons.visitorName,
        bookingCode: cons.bookingCode,
        preferredDate: cons.preferredDate,
        preferredTime: cons.preferredTime,
        meetingUrl: cons.meetingUrl || 'Will be shared shortly',
      },
    });
  }

  return sendSuccess(res, cons, 'Consultation updated');
});

const listSlots = asyncHandler(async (req, res) => {
  const slots = await ConsultationSlot.findAll({
    include: [{ model: User, as: 'assignedAdmin', attributes: ['id', 'fullName'] }],
    order: [['slotDate', 'ASC'], ['startTime', 'ASC']],
  });
  return sendSuccess(res, slots, 'Slots fetched');
});

const createSlot = asyncHandler(async (req, res) => {
  const slot = await ConsultationSlot.create(req.body);
  return sendSuccess(res, slot, 'Consultation slot created', 201);
});

const deleteSlot = asyncHandler(async (req, res) => {
  await ConsultationSlot.destroy({ where: { id: req.params.id } });
  return sendSuccess(res, { deleted: true }, 'Slot removed');
});

// SUPPORT TICKETS
const listSupportTickets = asyncHandler(async (req, res) => {
  const tickets = await SupportTicket.findAll({
    include: [
      { model: User, as: 'student', attributes: ['id', 'fullName', 'email'] },
      { model: Project, as: 'project', attributes: ['id', 'title'] },
      { model: SupportMessage, as: 'messages', include: [{ model: User, as: 'sender', attributes: ['id', 'fullName', 'roleType'] }] },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, tickets, 'Support tickets fetched');
});

const replyAndUpdateTicket = asyncHandler(async (req, res) => {
  const ticket = await SupportTicket.findByPk(req.params.id);
  if (!ticket) throw new AppError('Ticket not found', 404, 'NOT_FOUND');

  if (req.body.message) {
    await SupportMessage.create({
      ticketId: ticket.id,
      senderId: req.user.id,
      senderRole: 'ADMIN',
      message: req.body.message,
      isInternalNote: Boolean(req.body.isInternalNote),
    });
  }
  const updates = {};
  if (req.body.status) {
    updates.status = req.body.status;
    if (req.body.status === 'RESOLVED') updates.resolvedAt = new Date();
  }
  if (req.body.assignedAdminId) updates.assignedAdminId = req.body.assignedAdminId;
  await ticket.update(updates);

  await notifyUser({
    userId: ticket.userId,
    title: `Support Ticket ${ticket.ticketNumber} Updated`,
    message: `Status changed to ${ticket.status}. Check your ticket thread for details.`,
    category: 'SUPPORT',
    actionUrl: '/student/support',
  });

  return sendSuccess(res, ticket, 'Ticket updated');
});

// CERTIFICATES
const listCertificates = asyncHandler(async (req, res) => {
  const rows = await Certificate.findAll({
    include: [
      { model: User, as: 'student', attributes: ['id', 'fullName', 'email'] },
      { model: Project, as: 'project', attributes: ['id', 'title'] },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, rows, 'Certificates fetched');
});

const issueCertificate = asyncHandler(async (req, res) => {
  const cert = await certificateService.issueCertificate(req.body, req.user.id, req);
  return sendSuccess(res, cert, 'Certificate issued', 201);
});

const updateCertificateStatus = asyncHandler(async (req, res) => {
  const cert = await Certificate.findByPk(req.params.id);
  if (!cert) throw new AppError('Certificate not found', 404, 'NOT_FOUND');
  await cert.update({
    status: req.body.status,
    revokedReason: req.body.revokedReason || cert.revokedReason,
  });
  await recordAudit({ actorId: req.user.id, action: `CERTIFICATE_${req.body.status}`, entityType: 'Certificate', entityId: cert.id, req });
  return sendSuccess(res, cert, `Certificate updated to ${req.body.status}`);
});

// TEAM & RBAC
const listTeamAndRoles = asyncHandler(async (req, res) => {
  const [members, roles, permissions] = await Promise.all([
    User.findAll({
      where: { roleType: 'ADMIN' },
      include: [
        { model: AdminProfile, as: 'adminProfile' },
        { model: Role, as: 'roles' },
      ],
      order: [['createdAt', 'DESC']],
    }),
    Role.findAll({
      where: { name: { [Op.ne]: 'STUDENT' } },
      include: [{ model: Permission, as: 'permissions' }],
    }),
    Permission.findAll({ order: [['module', 'ASC']] }),
  ]);
  return sendSuccess(res, { members, roles, permissions }, 'Team and RBAC roles fetched');
});

const createTeamMember = asyncHandler(async (req, res) => {
  const { fullName, email, mobile, password, roleId, department, designation, specialization, isAvailableForConsultation } = req.body;
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new AppError('Email already exists', 409, 'EMAIL_EXISTS');

  const passwordHash = await bcrypt.hash(password || 'TechX@123456', 10);
  const created = await sequelize.transaction(async (t) => {
    const user = await User.create(
      {
        uuid: uuidv4(),
        fullName,
        email,
        mobile,
        passwordHash,
        roleType: 'ADMIN',
        status: 'ACTIVE',
        emailVerified: true,
      },
      { transaction: t }
    );
    await AdminProfile.create(
      {
        userId: user.id,
        employeeCode: `TX-EMP-${String(user.id).padStart(3, '0')}`,
        department: department || 'Operations',
        designation: designation || 'Team Member',
        specialization: specialization || '',
        isAvailableForConsultation: Boolean(isAvailableForConsultation),
      },
      { transaction: t }
    );
    await UserRole.create({ userId: user.id, roleId: Number(roleId) }, { transaction: t });
    return user;
  });
  await recordAudit({ actorId: req.user.id, action: 'TEAM_MEMBER_CREATED', entityType: 'User', entityId: created.id, req });
  return sendSuccess(res, created, 'Internal team member created', 201);
});

// COUPONS, TESTIMONIALS, CMS, TEMPLATES, SETTINGS, REPORTS
const listCoupons = asyncHandler(async (req, res) => {
  const rows = await Coupon.findAll({ order: [['createdAt', 'DESC']] });
  return sendSuccess(res, rows, 'Coupons fetched');
});

const saveCoupon = asyncHandler(async (req, res) => {
  const payload = { ...req.body, code: String(req.body.code).toUpperCase() };
  if (req.params.id) {
    const c = await Coupon.findByPk(req.params.id);
    if (!c) throw new AppError('Coupon not found', 404, 'NOT_FOUND');
    await c.update(payload);
    return sendSuccess(res, c, 'Coupon updated');
  }
  const c = await Coupon.create(payload);
  return sendSuccess(res, c, 'Coupon created', 201);
});

const listTestimonials = asyncHandler(async (req, res) => {
  const rows = await Testimonial.findAll({ order: [['createdAt', 'DESC']] });
  return sendSuccess(res, rows, 'Testimonials fetched');
});

const saveTestimonial = asyncHandler(async (req, res) => {
  if (req.params.id) {
    const t = await Testimonial.findByPk(req.params.id);
    if (!t) throw new AppError('Testimonial not found', 404, 'NOT_FOUND');
    await t.update(req.body);
    return sendSuccess(res, t, 'Testimonial updated');
  }
  const t = await Testimonial.create(req.body);
  return sendSuccess(res, t, 'Testimonial created', 201);
});

const getCmsContent = asyncHandler(async (req, res) => {
  const [pages, banners, templates] = await Promise.all([
    WebsitePage.findAll({ order: [['id', 'ASC']] }),
    WebsiteBanner.findAll({ order: [['displayOrder', 'ASC']] }),
    NotificationTemplate.findAll({ order: [['id', 'ASC']] }),
  ]);
  return sendSuccess(res, { pages, banners, templates }, 'CMS content fetched');
});

const updateCmsPage = asyncHandler(async (req, res) => {
  const page = await WebsitePage.findByPk(req.params.id);
  if (!page) throw new AppError('CMS page not found', 404, 'NOT_FOUND');
  await page.update({ ...req.body, updatedBy: req.user.id });
  return sendSuccess(res, page, 'CMS page updated');
});

const saveBanner = asyncHandler(async (req, res) => {
  if (req.params.id) {
    const b = await WebsiteBanner.findByPk(req.params.id);
    if (!b) throw new AppError('Banner not found', 404, 'NOT_FOUND');
    await b.update(req.body);
    return sendSuccess(res, b, 'Banner updated');
  }
  const b = await WebsiteBanner.create(req.body);
  return sendSuccess(res, b, 'Banner created', 201);
});

const updateNotificationTemplate = asyncHandler(async (req, res) => {
  const tpl = await NotificationTemplate.findByPk(req.params.id);
  if (!tpl) throw new AppError('Template not found', 404, 'NOT_FOUND');
  await tpl.update(req.body);
  return sendSuccess(res, tpl, 'Template updated');
});

const getReports = asyncHandler(async (req, res) => {
  const paidOrders = await Order.findAll({
    where: { status: 'PAID' },
    include: [{ model: Invoice, as: 'invoice' }, { model: User, as: 'student', attributes: ['fullName', 'email'] }],
    order: [['paidAt', 'DESC']],
  });

  const gstSummary = paidOrders.reduce(
    (acc, o) => {
      acc.taxableAmount += Number(o.taxableAmount);
      acc.cgstAmount += Number(o.cgstAmount);
      acc.sgstAmount += Number(o.sgstAmount);
      acc.igstAmount += Number(o.igstAmount);
      acc.taxAmount += Number(o.taxAmount);
      acc.grossRevenue += Number(o.totalAmount);
      return acc;
    },
    { taxableAmount: 0, cgstAmount: 0, sgstAmount: 0, igstAmount: 0, taxAmount: 0, grossRevenue: 0 }
  );

  return sendSuccess(res, { gstSummary, paidOrders }, 'GST & revenue report generated');
});

const getSettings = asyncHandler(async (req, res) => {
  const rows = await Setting.findAll({ order: [['settingGroup', 'ASC'], ['settingKey', 'ASC']] });
  return sendSuccess(
    res,
    {
      settings: rows,
      integrationsStatus: {
        razorpayConfigured: razorpayAdapter.isConfigured,
        smtpConfigured: mailer.isConfigured,
        storageDriver: storage.driver,
        s3Configured: storage.isS3Configured,
        whatsappEnabled: env.whatsapp.enabled,
      },
    },
    'Settings fetched'
  );
});

const updateSettings = asyncHandler(async (req, res) => {
  const updates = req.body.settings || [];
  for (const item of updates) {
    await Setting.update({ settingValue: String(item.settingValue) }, { where: { settingKey: item.settingKey } });
  }
  await recordAudit({ actorId: req.user.id, action: 'SETTINGS_UPDATED', entityType: 'Setting', req });
  return sendSuccess(res, { updated: updates.length }, 'Settings saved');
});

const adminDownloadInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findByPk(req.params.id, {
    include: [{ model: OrderItem, as: 'items' }, { model: Invoice, as: 'invoice' }],
  });
  if (!order || !order.invoice) throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  return paymentService.streamInvoicePdf(order.invoice, order, res);
});

module.exports = {
  getDashboard,
  listProjects,
  getProjectById,
  createProject,
  updateProject,
  changeProjectStatus,
  duplicateProject,
  deleteProject,
  uploadProjectFile,
  deleteProjectFile,
  saveCategory,
  deleteCategory,
  saveLanguage,
  deleteLanguage,
  listStudents,
  getStudentDetails,
  updateStudentStatus,
  listOrders,
  listPayments,
  listRefunds,
  processRefund,
  listConsultations,
  updateConsultation,
  listSlots,
  createSlot,
  deleteSlot,
  listSupportTickets,
  replyAndUpdateTicket,
  listCertificates,
  issueCertificate,
  updateCertificateStatus,
  listTeamAndRoles,
  createTeamMember,
  listCoupons,
  saveCoupon,
  listTestimonials,
  saveTestimonial,
  getCmsContent,
  updateCmsPage,
  saveBanner,
  updateNotificationTemplate,
  getReports,
  getSettings,
  updateSettings,
  adminDownloadInvoice,
};
