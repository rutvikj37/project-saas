const { Op } = require('sequelize');
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const storage = require('../config/storage');
const { sendSuccess, asyncHandler } = require('../utils/response');
const downloadService = require('../services/downloadService');
const consultationService = require('../services/consultationService');
const paymentService = require('../services/paymentService');
const certificateService = require('../services/certificateService');
const {
  User,
  StudentProfile,
  Project,
  ProgrammingLanguage,
  Category,
  ProjectPackage,
  Order,
  OrderItem,
  Payment,
  Invoice,
  RefundRequest,
  Consultation,
  SupportTicket,
  SupportMessage,
  SupportAttachment,
  Certificate,
  Wishlist,
  WishlistItem,
  Cart,
  CartItem,
  Notification,
  UserNotificationPreference,
} = require('../models');

const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [
    totalPurchasedProjects,
    recentPurchases,
    upcomingConsultations,
    openTicketsCount,
    notifications,
    recentProjects,
    recommendedProjects,
  ] = await Promise.all([
    OrderItem.count({
      where: { accessGranted: true },
      include: [{ model: Order, as: 'order', where: { userId, status: 'PAID' }, required: true }],
    }),
    OrderItem.findAll({
      where: { accessGranted: true },
      include: [
        { model: Order, as: 'order', where: { userId, status: 'PAID' }, required: true },
        { model: Project, as: 'project', attributes: ['id', 'title', 'slug', 'thumbnailUrl'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 5,
    }),
    Consultation.findAll({
      where: {
        userId,
        status: { [Op.in]: ['PENDING', 'CONFIRMED', 'ASSIGNED', 'RESCHEDULED'] },
      },
      include: [{ model: Project, as: 'project', attributes: ['id', 'title', 'slug'] }],
      order: [['preferredDate', 'ASC']],
      limit: 5,
    }),
    SupportTicket.count({
      where: { userId, status: { [Op.in]: ['OPEN', 'IN_PROGRESS', 'WAITING_FOR_STUDENT'] } },
    }),
    Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 8,
    }),
    Project.findAll({
      where: { status: 'PUBLISHED' },
      include: [
        { model: ProgrammingLanguage, as: 'language', attributes: ['id', 'name', 'slug', 'colorHex'] },
        { model: ProjectPackage, as: 'packages', where: { tier: 'BASIC' }, required: false, attributes: ['price', 'discountPrice'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 4,
    }),
    Project.findAll({
      where: { status: 'PUBLISHED', isFeatured: true },
      include: [
        { model: ProgrammingLanguage, as: 'language', attributes: ['id', 'name', 'slug', 'colorHex'] },
        { model: ProjectPackage, as: 'packages', where: { tier: 'BASIC' }, required: false, attributes: ['price', 'discountPrice'] },
      ],
      order: [['salesCount', 'DESC']],
      limit: 4,
    }),
  ]);

  const downloadsData = await downloadService.getEntitledPurchasesForStudent(userId);
  const availableDownloadFilesCount = downloadsData.purchases.reduce((sum, p) => sum + p.files.length, 0);

  return sendSuccess(
    res,
    {
      stats: {
        totalPurchasedProjects,
        availableDownloadFilesCount,
        upcomingConsultationsCount: upcomingConsultations.length,
        openSupportTicketsCount: openTicketsCount,
      },
      recentPurchases,
      upcomingConsultations,
      notifications,
      recentlyAddedProjects: recentProjects,
      recommendedProjects,
    },
    'Student dashboard loaded'
  );
});

const listPurchases = asyncHandler(async (req, res) => {
  const { purchases } = await downloadService.getEntitledPurchasesForStudent(req.user.id);
  return sendSuccess(res, purchases, 'Purchased projects fetched');
});

const getPurchaseById = asyncHandler(async (req, res) => {
  const { purchases } = await downloadService.getEntitledPurchasesForStudent(req.user.id);
  const match = purchases.find((p) => String(p.orderItemId) === String(req.params.id));
  if (!match) throw new AppError('Purchased item not found', 404, 'PURCHASE_NOT_FOUND');
  return sendSuccess(res, match, 'Purchase details fetched');
});

const getDownloads = asyncHandler(async (req, res) => {
  const data = await downloadService.getEntitledPurchasesForStudent(req.user.id);
  return sendSuccess(res, data, 'Download center loaded');
});

const requestFileDownload = asyncHandler(async (req, res) => {
  const result = await downloadService.authorizeFileDownload(req.user.id, req.params.fileId);
  return sendSuccess(
    res,
    {
      ...result,
      downloadUrl: `/api/downloads/stream/${result.token}`,
    },
    'Secure download link generated'
  );
});

const requestBundleDownload = asyncHandler(async (req, res) => {
  const result = await downloadService.authorizeBundleDownload(req.user.id, req.params.orderItemId);
  return sendSuccess(
    res,
    {
      ...result,
      downloadUrl: `/api/downloads/stream/${result.token}`,
    },
    'Secure bundle ZIP link generated'
  );
});

const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.findAll({
    where: { userId: req.user.id },
    include: [
      { model: OrderItem, as: 'items', include: [{ model: Project, as: 'project', attributes: ['id', 'title', 'slug', 'thumbnailUrl'] }] },
      { model: Payment, as: 'payments' },
      { model: Invoice, as: 'invoice' },
      { model: RefundRequest, as: 'refundRequests' },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, orders, 'Orders fetched');
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    where: { id: req.params.id, userId: req.user.id },
    include: [
      { model: OrderItem, as: 'items', include: [{ model: Project, as: 'project' }] },
      { model: Payment, as: 'payments' },
      { model: Invoice, as: 'invoice' },
      { model: RefundRequest, as: 'refundRequests' },
    ],
  });
  if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  return sendSuccess(res, order, 'Order details fetched');
});

const downloadOrderInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    where: { id: req.params.id, userId: req.user.id, status: 'PAID' },
    include: [{ model: OrderItem, as: 'items' }, { model: Invoice, as: 'invoice' }],
  });
  if (!order || !order.invoice) throw new AppError('Invoice not available for this order', 404, 'INVOICE_NOT_FOUND');
  return paymentService.streamInvoicePdf(order.invoice, order, res);
});

const requestRefund = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    where: { id: req.params.id, userId: req.user.id, status: 'PAID' },
    include: [{ model: Payment, as: 'payments' }],
  });
  if (!order) throw new AppError('Paid order not found', 404, 'ORDER_NOT_FOUND');
  const existing = await RefundRequest.findOne({
    where: { orderId: order.id, status: { [Op.in]: ['REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'PROCESSED'] } },
  });
  if (existing) throw new AppError('A refund request already exists for this order', 409, 'REFUND_EXISTS');

  const refund = await RefundRequest.create({
    orderId: order.id,
    paymentId: order.payments?.[0]?.id || null,
    userId: req.user.id,
    amount: order.totalAmount,
    reason: req.body.reason || 'Requested by student',
    status: 'REQUESTED',
  });
  return sendSuccess(res, refund, 'Refund request submitted', 201);
});

const listPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.findAll({
    where: { userId: req.user.id },
    include: [{ model: Order, as: 'order', attributes: ['id', 'orderNumber', 'totalAmount', 'status'] }],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, payments, 'Payment history fetched');
});

const listConsultations = asyncHandler(async (req, res) => {
  const rows = await Consultation.findAll({
    where: { userId: req.user.id },
    include: [
      { model: Project, as: 'project', attributes: ['id', 'title', 'slug'] },
      { model: ProgrammingLanguage, as: 'language', attributes: ['id', 'name'] },
    ],
    order: [['preferredDate', 'DESC'], ['createdAt', 'DESC']],
  });
  return sendSuccess(res, rows, 'Consultations fetched');
});

const bookConsultation = asyncHandler(async (req, res) => {
  const booking = await consultationService.createConsultationBooking(req.body, req.user, req);
  return sendSuccess(res, booking, 'Consultation booked successfully', 201);
});

const rescheduleConsultation = asyncHandler(async (req, res) => {
  const updated = await consultationService.rescheduleByStudent(req.user.id, req.params.id, req.body);
  return sendSuccess(res, updated, 'Consultation rescheduled');
});

const cancelConsultation = asyncHandler(async (req, res) => {
  const updated = await consultationService.cancelByStudent(req.user.id, req.params.id);
  return sendSuccess(res, updated, 'Consultation cancelled');
});

const submitConsultationFeedback = asyncHandler(async (req, res) => {
  const cons = await Consultation.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!cons) throw new AppError('Consultation not found', 404, 'NOT_FOUND');
  if (cons.status !== 'COMPLETED') throw new AppError('Feedback can only be submitted after completion', 400, 'NOT_COMPLETED');
  await cons.update({
    studentFeedback: req.body.feedback,
    studentRating: Number(req.body.rating || 5),
  });
  return sendSuccess(res, cons, 'Feedback submitted');
});

const listSupportTickets = asyncHandler(async (req, res) => {
  const tickets = await SupportTicket.findAll({
    where: { userId: req.user.id },
    include: [
      { model: Project, as: 'project', attributes: ['id', 'title', 'slug'] },
      {
        model: SupportMessage,
        as: 'messages',
        where: { isInternalNote: false },
        required: false,
        include: [{ model: User, as: 'sender', attributes: ['id', 'fullName', 'roleType'] }],
      },
      { model: SupportAttachment, as: 'attachments' },
    ],
    order: [['createdAt', 'DESC']],
  });
  return sendSuccess(res, tickets, 'Support tickets fetched');
});

const createSupportTicket = asyncHandler(async (req, res) => {
  const ticketNumber = `TXPH-TKT-${Date.now().toString().slice(-6)}${crypto.randomInt(10, 99)}`;
  const ticket = await SupportTicket.create({
    ticketNumber,
    userId: req.user.id,
    projectId: req.body.projectId || null,
    category: req.body.category,
    subject: req.body.subject,
    description: req.body.description,
    priority: req.body.priority || 'MEDIUM',
    status: 'OPEN',
  });

  const msg = await SupportMessage.create({
    ticketId: ticket.id,
    senderId: req.user.id,
    senderRole: 'STUDENT',
    message: req.body.description,
    isInternalNote: false,
  });

  if (req.file) {
    const saved = storage.saveLocalFile(req.file.buffer, 'support', req.file.originalname);
    await SupportAttachment.create({
      ticketId: ticket.id,
      messageId: msg.id,
      fileName: req.file.originalname,
      storageKey: saved.storageKey,
      mimeType: req.file.mimetype,
      fileSizeBytes: req.file.size,
    });
  }

  return sendSuccess(res, ticket, 'Support ticket created', 201);
});

const replySupportTicket = asyncHandler(async (req, res) => {
  const ticket = await SupportTicket.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!ticket) throw new AppError('Support ticket not found', 404, 'TICKET_NOT_FOUND');

  const msg = await SupportMessage.create({
    ticketId: ticket.id,
    senderId: req.user.id,
    senderRole: 'STUDENT',
    message: req.body.message,
    isInternalNote: false,
  });

  if (req.file) {
    const saved = storage.saveLocalFile(req.file.buffer, 'support', req.file.originalname);
    await SupportAttachment.create({
      ticketId: ticket.id,
      messageId: msg.id,
      fileName: req.file.originalname,
      storageKey: saved.storageKey,
      mimeType: req.file.mimetype,
      fileSizeBytes: req.file.size,
    });
  }

  if (ticket.status === 'WAITING_FOR_STUDENT' || ticket.status === 'RESOLVED') {
    await ticket.update({ status: 'IN_PROGRESS' });
  }
  return sendSuccess(res, msg, 'Reply added', 201);
});

const listCertificates = asyncHandler(async (req, res) => {
  const rows = await Certificate.findAll({
    where: { userId: req.user.id },
    include: [{ model: Project, as: 'project', attributes: ['id', 'title', 'slug'] }],
    order: [['issueDate', 'DESC']],
  });
  return sendSuccess(res, rows, 'Certificates fetched');
});

const downloadCertificatePdf = asyncHandler(async (req, res) => {
  const cert = await Certificate.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!cert) throw new AppError('Certificate not found', 404, 'CERTIFICATE_NOT_FOUND');
  return certificateService.streamCertificatePdf(cert, res);
});

const getWishlist = asyncHandler(async (req, res) => {
  const [wl] = await Wishlist.findOrCreate({ where: { userId: req.user.id }, defaults: { userId: req.user.id } });
  const items = await WishlistItem.findAll({
    where: { wishlistId: wl.id },
    include: [
      {
        model: Project,
        as: 'project',
        include: [
          { model: ProgrammingLanguage, as: 'language', attributes: ['id', 'name', 'slug', 'colorHex'] },
          { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
          { model: ProjectPackage, as: 'packages', where: { tier: 'BASIC' }, required: false },
        ],
      },
    ],
  });
  return sendSuccess(res, items, 'Wishlist fetched');
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { projectId } = req.body;
  const [wl] = await Wishlist.findOrCreate({ where: { userId: req.user.id }, defaults: { userId: req.user.id } });
  const existing = await WishlistItem.findOne({ where: { wishlistId: wl.id, projectId } });
  if (existing) {
    await existing.destroy();
    return sendSuccess(res, { inWishlist: false }, 'Removed from wishlist');
  }
  await WishlistItem.create({ wishlistId: wl.id, projectId });
  return sendSuccess(res, { inWishlist: true }, 'Added to wishlist', 201);
});

const getCart = asyncHandler(async (req, res) => {
  const [cart] = await Cart.findOrCreate({ where: { userId: req.user.id }, defaults: { userId: req.user.id } });
  const items = await CartItem.findAll({
    where: { cartId: cart.id },
    include: [
      { model: Project, as: 'project', attributes: ['id', 'title', 'slug', 'thumbnailUrl'] },
      { model: ProjectPackage, as: 'package' },
    ],
  });
  return sendSuccess(res, items, 'Cart fetched');
});

const addToCart = asyncHandler(async (req, res) => {
  const { projectId, packageId } = req.body;
  const [cart] = await Cart.findOrCreate({ where: { userId: req.user.id }, defaults: { userId: req.user.id } });
  const existing = await CartItem.findOne({ where: { cartId: cart.id, projectId } });
  if (existing) {
    await existing.update({ packageId });
    return sendSuccess(res, existing, 'Cart package updated');
  }
  const item = await CartItem.create({ cartId: cart.id, projectId, packageId });
  return sendSuccess(res, item, 'Added to cart', 201);
});

const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ where: { userId: req.user.id } });
  if (cart) {
    await CartItem.destroy({ where: { cartId: cart.id, id: req.params.itemId } });
  }
  return sendSuccess(res, { removed: true }, 'Item removed from cart');
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [
      { model: StudentProfile, as: 'studentProfile' },
      { model: UserNotificationPreference, as: 'notificationPreferences' },
    ],
  });
  return sendSuccess(res, user, 'Profile fetched');
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id);
  await user.update({
    fullName: req.body.fullName || user.fullName,
    mobile: req.body.mobile || user.mobile,
  });
  const [profile] = await StudentProfile.findOrCreate({
    where: { userId: req.user.id },
    defaults: { userId: req.user.id },
  });
  await profile.update({
    collegeName: req.body.collegeName ?? profile.collegeName,
    course: req.body.course ?? profile.course,
    academicYear: req.body.academicYear ?? profile.academicYear,
    city: req.body.city ?? profile.city,
    state: req.body.state ?? profile.state,
    billingAddress: req.body.billingAddress ?? profile.billingAddress,
    gstin: req.body.gstin ?? profile.gstin,
  });

  if (req.body.notificationPreferences) {
    const [prefs] = await UserNotificationPreference.findOrCreate({
      where: { userId: req.user.id },
      defaults: { userId: req.user.id },
    });
    await prefs.update(req.body.notificationPreferences);
  }

  return sendSuccess(res, { user, profile }, 'Profile updated');
});

const markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.update({ isRead: true, readAt: new Date() }, { where: { id: req.params.id, userId: req.user.id } });
  return sendSuccess(res, { read: true }, 'Notification marked read');
});

module.exports = {
  getDashboard,
  listPurchases,
  getPurchaseById,
  getDownloads,
  requestFileDownload,
  requestBundleDownload,
  listOrders,
  getOrderById,
  downloadOrderInvoice,
  requestRefund,
  listPayments,
  listConsultations,
  bookConsultation,
  rescheduleConsultation,
  cancelConsultation,
  submitConsultationFeedback,
  listSupportTickets,
  createSupportTicket,
  replySupportTicket,
  listCertificates,
  downloadCertificatePdf,
  getWishlist,
  toggleWishlist,
  getCart,
  addToCart,
  removeFromCart,
  getProfile,
  updateProfile,
  markNotificationRead,
};
