const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const userModels = require('./userModels')(sequelize);
const catalogModels = require('./catalogModels')(sequelize);
const commerceModels = require('./commerceModels')(sequelize);
const serviceModels = require('./serviceModels')(sequelize);
const cmsModels = require('./cmsModels')(sequelize);

const models = {
  ...userModels,
  ...catalogModels,
  ...commerceModels,
  ...serviceModels,
  ...cmsModels,
};

const {
  User,
  StudentProfile,
  AdminProfile,
  Role,
  Permission,
  RolePermission,
  UserRole,
  RefreshToken,
  Category,
  ProgrammingLanguage,
  Project,
  ProjectTechnology,
  ProjectImage,
  ProjectVideo,
  ProjectFile,
  ProjectPackage,
  PackageFeature,
  Wishlist,
  WishlistItem,
  Cart,
  CartItem,
  Coupon,
  Order,
  OrderItem,
  CouponUsage,
  Payment,
  Invoice,
  RefundRequest,
  ConsultationSlot,
  Consultation,
  ConsultationAssignment,
  SupportTicket,
  SupportMessage,
  SupportAttachment,
  DownloadLog,
  Certificate,
  CertificateVerification,
  Notification,
  UserNotificationPreference,
  AuditLog,
  WebsitePage,
} = models;

// User & RBAC associations
User.hasOne(StudentProfile, { foreignKey: 'userId', as: 'studentProfile' });
StudentProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(AdminProfile, { foreignKey: 'userId', as: 'adminProfile' });
AdminProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.belongsToMany(Role, { through: UserRole, foreignKey: 'userId', otherKey: 'roleId', as: 'roles' });
Role.belongsToMany(User, { through: UserRole, foreignKey: 'roleId', otherKey: 'userId', as: 'users' });

Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'roleId', otherKey: 'permissionId', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permissionId', otherKey: 'roleId', as: 'roles' });

User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Catalog & Project associations
Category.hasMany(Project, { foreignKey: 'categoryId', as: 'projects' });
Project.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

ProgrammingLanguage.hasMany(Project, { foreignKey: 'languageId', as: 'projects' });
Project.belongsTo(ProgrammingLanguage, { foreignKey: 'languageId', as: 'language' });

Project.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

Project.hasMany(ProjectTechnology, { foreignKey: 'projectId', as: 'technologies' });
ProjectTechnology.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Project.hasMany(ProjectImage, { foreignKey: 'projectId', as: 'images' });
ProjectImage.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Project.hasMany(ProjectVideo, { foreignKey: 'projectId', as: 'videos' });
ProjectVideo.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Project.hasMany(ProjectFile, { foreignKey: 'projectId', as: 'files' });
ProjectFile.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Project.hasMany(ProjectPackage, { foreignKey: 'projectId', as: 'packages' });
ProjectPackage.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

ProjectPackage.hasMany(PackageFeature, { foreignKey: 'packageId', as: 'features' });
PackageFeature.belongsTo(ProjectPackage, { foreignKey: 'packageId', as: 'package' });

// Wishlist & Cart associations
User.hasOne(Wishlist, { foreignKey: 'userId', as: 'wishlist' });
Wishlist.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Wishlist.hasMany(WishlistItem, { foreignKey: 'wishlistId', as: 'items' });
WishlistItem.belongsTo(Wishlist, { foreignKey: 'wishlistId', as: 'wishlist' });
WishlistItem.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

User.hasOne(Cart, { foreignKey: 'userId', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Cart.hasMany(CartItem, { foreignKey: 'cartId', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId', as: 'cart' });
CartItem.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
CartItem.belongsTo(ProjectPackage, { foreignKey: 'packageId', as: 'package' });

// Orders, Payments, Invoices, Coupons, Refunds
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'student' });

Order.belongsTo(Coupon, { foreignKey: 'couponId', as: 'coupon' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
OrderItem.belongsTo(ProjectPackage, { foreignKey: 'packageId', as: 'package' });

Order.hasMany(Payment, { foreignKey: 'orderId', as: 'payments' });
Payment.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Order.hasOne(Invoice, { foreignKey: 'orderId', as: 'invoice' });
Invoice.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Invoice.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Order.hasMany(RefundRequest, { foreignKey: 'orderId', as: 'refundRequests' });
RefundRequest.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
RefundRequest.belongsTo(Payment, { foreignKey: 'paymentId', as: 'payment' });
RefundRequest.belongsTo(User, { foreignKey: 'userId', as: 'student' });
RefundRequest.belongsTo(User, { foreignKey: 'processedBy', as: 'processor' });

Coupon.hasMany(CouponUsage, { foreignKey: 'couponId', as: 'usages' });
CouponUsage.belongsTo(Coupon, { foreignKey: 'couponId', as: 'coupon' });
CouponUsage.belongsTo(User, { foreignKey: 'userId', as: 'user' });
CouponUsage.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// Consultations
ConsultationSlot.belongsTo(User, { foreignKey: 'assignedAdminId', as: 'assignedAdmin' });
ConsultationSlot.hasMany(Consultation, { foreignKey: 'slotId', as: 'consultations' });

Consultation.belongsTo(User, { foreignKey: 'userId', as: 'student' });
Consultation.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Consultation.belongsTo(ProgrammingLanguage, { foreignKey: 'languageId', as: 'language' });
Consultation.belongsTo(ConsultationSlot, { foreignKey: 'slotId', as: 'slot' });
Consultation.belongsTo(OrderItem, { foreignKey: 'orderItemId', as: 'orderItem' });
Consultation.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Consultation.hasMany(ConsultationAssignment, { foreignKey: 'consultationId', as: 'assignments' });

ConsultationAssignment.belongsTo(Consultation, { foreignKey: 'consultationId', as: 'consultation' });
ConsultationAssignment.belongsTo(User, { foreignKey: 'adminUserId', as: 'adminUser' });
ConsultationAssignment.belongsTo(User, { foreignKey: 'assignedBy', as: 'assigner' });

// Support Tickets
SupportTicket.belongsTo(User, { foreignKey: 'userId', as: 'student' });
SupportTicket.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
SupportTicket.belongsTo(User, { foreignKey: 'assignedAdminId', as: 'assignedAdmin' });
SupportTicket.hasMany(SupportMessage, { foreignKey: 'ticketId', as: 'messages' });
SupportTicket.hasMany(SupportAttachment, { foreignKey: 'ticketId', as: 'attachments' });

SupportMessage.belongsTo(SupportTicket, { foreignKey: 'ticketId', as: 'ticket' });
SupportMessage.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
SupportMessage.hasMany(SupportAttachment, { foreignKey: 'messageId', as: 'attachments' });

SupportAttachment.belongsTo(SupportTicket, { foreignKey: 'ticketId', as: 'ticket' });
SupportAttachment.belongsTo(SupportMessage, { foreignKey: 'messageId', as: 'message' });

// Downloads & Certificates
DownloadLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
DownloadLog.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
DownloadLog.belongsTo(OrderItem, { foreignKey: 'orderItemId', as: 'orderItem' });
DownloadLog.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
DownloadLog.belongsTo(ProjectFile, { foreignKey: 'fileId', as: 'file' });

Certificate.belongsTo(User, { foreignKey: 'userId', as: 'student' });
Certificate.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Certificate.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Certificate.belongsTo(Consultation, { foreignKey: 'consultationId', as: 'consultation' });
Certificate.belongsTo(User, { foreignKey: 'approvedBy', as: 'approver' });
Certificate.hasMany(CertificateVerification, { foreignKey: 'certificateId', as: 'verifications' });
CertificateVerification.belongsTo(Certificate, { foreignKey: 'certificateId', as: 'certificate' });

// Notifications, Audit, CMS
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(UserNotificationPreference, { foreignKey: 'userId', as: 'notificationPreferences' });
UserNotificationPreference.belongsTo(User, { foreignKey: 'userId', as: 'user' });

AuditLog.belongsTo(User, { foreignKey: 'actorId', as: 'actor' });
WebsitePage.belongsTo(User, { foreignKey: 'updatedBy', as: 'editor' });

module.exports = {
  sequelize,
  Sequelize,
  ...models,
};
