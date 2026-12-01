const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Wishlist = sequelize.define(
    'Wishlist',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
    },
    { tableName: 'wishlist' }
  );

  const WishlistItem = sequelize.define(
    'WishlistItem',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      wishlistId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'wishlist_id' },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
    },
    { tableName: 'wishlist_items' }
  );

  const Cart = sequelize.define(
    'Cart',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
    },
    { tableName: 'carts' }
  );

  const CartItem = sequelize.define(
    'CartItem',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      cartId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'cart_id' },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      packageId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'package_id' },
    },
    { tableName: 'cart_items' }
  );

  const Coupon = sequelize.define(
    'Coupon',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(255), allowNull: true },
      discountType: { type: DataTypes.ENUM('PERCENTAGE', 'FIXED'), allowNull: false, field: 'discount_type' },
      discountValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'discount_value' },
      maxDiscountAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'max_discount_amount' },
      minOrderAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'min_order_amount' },
      usageLimit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'usage_limit' },
      usedCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'used_count' },
      perUserLimit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1, field: 'per_user_limit' },
      validFrom: { type: DataTypes.DATE, allowNull: true, field: 'valid_from' },
      validUntil: { type: DataTypes.DATE, allowNull: true, field: 'valid_until' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'coupons', paranoid: true, deletedAt: 'deleted_at' }
  );

  const Order = sequelize.define(
    'Order',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      orderNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'order_number' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      orderType: { type: DataTypes.ENUM('PROJECT_PURCHASE', 'CONSULTATION_BOOKING'), allowNull: false, defaultValue: 'PROJECT_PURCHASE', field: 'order_type' },
      couponId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'coupon_id' },
      subtotalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'subtotal_amount' },
      discountAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'discount_amount' },
      taxableAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'taxable_amount' },
      gstRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 18.0, field: 'gst_rate' },
      cgstAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'cgst_amount' },
      sgstAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'sgst_amount' },
      igstAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'igst_amount' },
      taxAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'tax_amount' },
      totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_amount' },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      status: { type: DataTypes.ENUM('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED'), allowNull: false, defaultValue: 'PENDING' },
      razorpayOrderId: { type: DataTypes.STRING(100), allowNull: true, unique: true, field: 'razorpay_order_id' },
      billingName: { type: DataTypes.STRING(150), allowNull: true, field: 'billing_name' },
      billingEmail: { type: DataTypes.STRING(180), allowNull: true, field: 'billing_email' },
      billingMobile: { type: DataTypes.STRING(20), allowNull: true, field: 'billing_mobile' },
      billingState: { type: DataTypes.STRING(100), allowNull: true, field: 'billing_state' },
      billingAddress: { type: DataTypes.TEXT, allowNull: true, field: 'billing_address' },
      paidAt: { type: DataTypes.DATE, allowNull: true, field: 'paid_at' },
    },
    { tableName: 'orders', paranoid: true, deletedAt: 'deleted_at' }
  );

  const OrderItem = sequelize.define(
    'OrderItem',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'order_id' },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      packageId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'package_id' },
      packageTier: { type: DataTypes.ENUM('BASIC', 'GUIDED', 'PREMIUM'), allowNull: false, field: 'package_tier' },
      projectTitleSnapshot: { type: DataTypes.STRING(200), allowNull: false, field: 'project_title_snapshot' },
      packageNameSnapshot: { type: DataTypes.STRING(100), allowNull: false, field: 'package_name_snapshot' },
      unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'unit_price' },
      discountAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'discount_amount' },
      finalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'final_price' },
      consultationsEntitled: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'consultations_entitled' },
      consultationsUsed: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'consultations_used' },
      supportExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'support_expires_at' },
      accessGranted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'access_granted' },
    },
    { tableName: 'order_items' }
  );

  const CouponUsage = sequelize.define(
    'CouponUsage',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      couponId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'coupon_id' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'order_id' },
      discountApplied: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'discount_applied' },
    },
    { tableName: 'coupon_usages' }
  );

  const Payment = sequelize.define(
    'Payment',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'order_id' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      gateway: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'razorpay' },
      razorpayOrderId: { type: DataTypes.STRING(100), allowNull: true, field: 'razorpay_order_id' },
      razorpayPaymentId: { type: DataTypes.STRING(100), allowNull: true, unique: true, field: 'razorpay_payment_id' },
      razorpaySignature: { type: DataTypes.STRING(255), allowNull: true, field: 'razorpay_signature' },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'INR' },
      paymentMethod: { type: DataTypes.STRING(60), allowNull: true, field: 'payment_method' },
      status: { type: DataTypes.ENUM('CREATED', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED'), allowNull: false, defaultValue: 'CREATED' },
      failureReason: { type: DataTypes.STRING(500), allowNull: true, field: 'failure_reason' },
      verifiedVia: { type: DataTypes.ENUM('SIGNATURE', 'WEBHOOK', 'RECONCILIATION', 'MANUAL_ADMIN'), allowNull: true, field: 'verified_via' },
      gatewayPayload: { type: DataTypes.JSON, allowNull: true, field: 'gateway_payload' },
      paidAt: { type: DataTypes.DATE, allowNull: true, field: 'paid_at' },
    },
    { tableName: 'payments' }
  );

  const PaymentWebhookEvent = sequelize.define(
    'PaymentWebhookEvent',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      eventId: { type: DataTypes.STRING(150), allowNull: false, unique: true, field: 'event_id' },
      eventType: { type: DataTypes.STRING(100), allowNull: false, field: 'event_type' },
      razorpayOrderId: { type: DataTypes.STRING(100), allowNull: true, field: 'razorpay_order_id' },
      razorpayPaymentId: { type: DataTypes.STRING(100), allowNull: true, field: 'razorpay_payment_id' },
      signatureValid: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'signature_valid' },
      processed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      payload: { type: DataTypes.JSON, allowNull: false },
      processingNotes: { type: DataTypes.TEXT, allowNull: true, field: 'processing_notes' },
    },
    { tableName: 'payment_webhook_events' }
  );

  const Invoice = sequelize.define(
    'Invoice',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      invoiceNumber: { type: DataTypes.STRING(60), allowNull: false, unique: true, field: 'invoice_number' },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true, field: 'order_id' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      companyName: { type: DataTypes.STRING(200), allowNull: false, field: 'company_name' },
      companyGstin: { type: DataTypes.STRING(30), allowNull: true, field: 'company_gstin' },
      companyAddress: { type: DataTypes.TEXT, allowNull: true, field: 'company_address' },
      studentName: { type: DataTypes.STRING(150), allowNull: false, field: 'student_name' },
      studentEmail: { type: DataTypes.STRING(180), allowNull: false, field: 'student_email' },
      studentAddress: { type: DataTypes.TEXT, allowNull: true, field: 'student_address' },
      taxableAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'taxable_amount' },
      cgstAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'cgst_amount' },
      sgstAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'sgst_amount' },
      igstAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.0, field: 'igst_amount' },
      totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_amount' },
      issuedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'issued_at' },
    },
    { tableName: 'invoices' }
  );

  const RefundRequest = sequelize.define(
    'RefundRequest',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'order_id' },
      paymentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'payment_id' },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      reason: { type: DataTypes.TEXT, allowNull: false },
      status: { type: DataTypes.ENUM('REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PROCESSED'), allowNull: false, defaultValue: 'REQUESTED' },
      gatewayRefundId: { type: DataTypes.STRING(100), allowNull: true, field: 'gateway_refund_id' },
      adminNotes: { type: DataTypes.TEXT, allowNull: true, field: 'admin_notes' },
      processedBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'processed_by' },
      processedAt: { type: DataTypes.DATE, allowNull: true, field: 'processed_at' },
    },
    { tableName: 'refund_requests' }
  );

  return {
    Wishlist,
    WishlistItem,
    Cart,
    CartItem,
    Coupon,
    Order,
    OrderItem,
    CouponUsage,
    Payment,
    PaymentWebhookEvent,
    Invoice,
    RefundRequest,
  };
};
