const crypto = require('crypto');
const PDFDocument = require('pdfkit');
const AppError = require('../utils/AppError');
const razorpayAdapter = require('../config/razorpay');
const { notifyUser } = require('./notificationService');
const { recordAudit } = require('../middleware/auditLog');
const {
  sequelize,
  User,
  StudentProfile,
  Project,
  ProjectPackage,
  Cart,
  CartItem,
  Coupon,
  CouponUsage,
  Order,
  OrderItem,
  Payment,
  PaymentWebhookEvent,
  Invoice,
  RefundRequest,
  Setting,
} = require('../models');

async function getSettingsMap() {
  const rows = await Setting.findAll();
  return Object.fromEntries(rows.map((r) => [r.settingKey, r.settingValue]));
}

async function calculateCouponDiscount({ couponCode, userId, subtotal }) {
  if (!couponCode) return { coupon: null, discount: 0 };
  const coupon = await Coupon.findOne({ where: { code: couponCode.toUpperCase(), isActive: true } });
  if (!coupon) throw new AppError('Invalid or inactive coupon code', 400, 'INVALID_COUPON');

  const now = new Date();
  if (coupon.validFrom && coupon.validFrom > now) throw new AppError('Coupon is not active yet', 400, 'COUPON_NOT_STARTED');
  if (coupon.validUntil && coupon.validUntil < now) throw new AppError('Coupon has expired', 400, 'COUPON_EXPIRED');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new AppError('Coupon usage limit reached', 400, 'COUPON_EXHAUSTED');
  if (subtotal < Number(coupon.minOrderAmount)) {
    throw new AppError(`Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`, 400, 'COUPON_MIN_AMOUNT');
  }

  const userUsages = await CouponUsage.count({ where: { couponId: coupon.id, userId } });
  if (userUsages >= coupon.perUserLimit) {
    throw new AppError('You have already reached the usage limit for this coupon', 400, 'COUPON_USER_LIMIT');
  }

  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = (subtotal * Number(coupon.discountValue)) / 100;
    if (coupon.maxDiscountAmount) {
      discount = Math.min(discount, Number(coupon.maxDiscountAmount));
    }
  } else {
    discount = Number(coupon.discountValue);
  }
  discount = Number(Math.min(discount, subtotal).toFixed(2));
  return { coupon, discount };
}

async function createCheckoutOrder(userId, payload, req) {
  const user = await User.findByPk(userId, { include: [{ model: StudentProfile, as: 'studentProfile' }] });
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

  const settings = await getSettingsMap();
  const gstRate = Number(settings.gst_rate_percent || 18);
  const companyState = (settings.company_state || 'Gujarat').toLowerCase();
  const billingState = payload.billingState || user.studentProfile?.state || 'Gujarat';
  const isIntraState = billingState.toLowerCase() === companyState;

  let lineItems = [];
  if (payload.fromCart) {
    const cart = await Cart.findOne({
      where: { userId },
      include: [{ model: CartItem, as: 'items', include: [{ model: Project, as: 'project' }, { model: ProjectPackage, as: 'package' }] }],
    });
    if (!cart || !cart.items.length) throw new AppError('Your cart is empty', 400, 'EMPTY_CART');
    lineItems = cart.items.map((ci) => ({ project: ci.project, pkg: ci.package }));
  } else {
    if (!payload.projectId || !payload.packageId) {
      throw new AppError('projectId and packageId are required', 400, 'MISSING_PROJECT_PACKAGE');
    }
    const project = await Project.findOne({ where: { id: payload.projectId, status: 'PUBLISHED' } });
    if (!project) throw new AppError('Project not found or unavailable', 404, 'PROJECT_NOT_FOUND');
    const pkg = await ProjectPackage.findOne({ where: { id: payload.packageId, projectId: project.id, isActive: true } });
    if (!pkg) throw new AppError('Selected package not found', 404, 'PACKAGE_NOT_FOUND');
    lineItems = [{ project, pkg }];
  }

  const subtotal = Number(
    lineItems.reduce((sum, item) => sum + Number(item.pkg.discountPrice || item.pkg.price), 0).toFixed(2)
  );
  const { coupon, discount } = await calculateCouponDiscount({ couponCode: payload.couponCode, userId, subtotal });

  const taxable = Number(Math.max(0, subtotal - discount).toFixed(2));
  const taxAmount = Number(((taxable * gstRate) / 100).toFixed(2));
  const cgst = isIntraState ? Number((taxAmount / 2).toFixed(2)) : 0;
  const sgst = isIntraState ? Number((taxAmount - cgst).toFixed(2)) : 0;
  const igst = isIntraState ? 0 : taxAmount;
  const total = Number((taxable + taxAmount).toFixed(2));

  const orderNumber = `TXPH-ORD-${Date.now().toString().slice(-8)}${crypto.randomInt(10, 99)}`;

  let razorpayOrder = null;
  if (razorpayAdapter.isConfigured && total > 0) {
    razorpayOrder = await razorpayAdapter.client.orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt: orderNumber,
      notes: { userId: String(userId), orderNumber },
    });
  } else {
    // Explicit unconfigured sandbox/order reference; never claims payment is verified!
    razorpayOrder = {
      id: `rzp_unconfigured_${orderNumber}`,
      amount: Math.round(total * 100),
      currency: 'INR',
      configured: false,
    };
  }

  const createdOrder = await sequelize.transaction(async (t) => {
    const order = await Order.create(
      {
        orderNumber,
        userId,
        orderType: 'PROJECT_PURCHASE',
        couponId: coupon ? coupon.id : null,
        subtotalAmount: subtotal,
        discountAmount: discount,
        taxableAmount: taxable,
        gstRate,
        cgstAmount: cgst,
        sgstAmount: sgst,
        igstAmount: igst,
        taxAmount,
        totalAmount: total,
        currency: 'INR',
        status: 'PENDING',
        razorpayOrderId: razorpayOrder.id,
        billingName: payload.billingName || user.fullName,
        billingEmail: payload.billingEmail || user.email,
        billingMobile: payload.billingMobile || user.mobile,
        billingState,
        billingAddress: payload.billingAddress || user.studentProfile?.billingAddress || '',
      },
      { transaction: t }
    );

    for (const item of lineItems) {
      const itemPrice = Number(item.pkg.discountPrice || item.pkg.price);
      await OrderItem.create(
        {
          orderId: order.id,
          projectId: item.project.id,
          packageId: item.pkg.id,
          packageTier: item.pkg.tier,
          projectTitleSnapshot: item.project.title,
          packageNameSnapshot: item.pkg.name,
          unitPrice: itemPrice,
          discountAmount: 0,
          finalPrice: itemPrice,
          consultationsEntitled: item.pkg.includedConsultations,
          consultationsUsed: 0,
          accessGranted: false,
        },
        { transaction: t }
      );
    }

    await Payment.create(
      {
        orderId: order.id,
        userId,
        gateway: 'razorpay',
        razorpayOrderId: razorpayOrder.id,
        amount: total,
        currency: 'INR',
        status: 'CREATED',
      },
      { transaction: t }
    );

    if (coupon) {
      await CouponUsage.create(
        { couponId: coupon.id, userId, orderId: order.id, discountApplied: discount },
        { transaction: t }
      );
      await coupon.increment('usedCount', { transaction: t });
    }

    return order;
  });

  await recordAudit({ actorId: userId, action: 'ORDER_CREATED', entityType: 'Order', entityId: createdOrder.id, req });

  return {
    order: createdOrder,
    razorpay: {
      configured: razorpayAdapter.isConfigured,
      keyId: razorpayAdapter.keyId || null,
      razorpayOrderId: razorpayOrder.id,
      amountPaise: Math.round(total * 100),
      currency: 'INR',
    },
  };
}

async function finalizePaidOrder({ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, verifiedVia, paymentMethod = 'razorpay', gatewayPayload = null }) {
  return sequelize.transaction(async (t) => {
    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items', include: [{ model: ProjectPackage, as: 'package' }] }],
      lock: t.LOCK.UPDATE,
      transaction: t,
    });
    if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');

    // Idempotency: if already PAID, do not double-grant or double-invoice
    if (order.status === 'PAID') {
      return { order, alreadyProcessed: true };
    }

    const now = new Date();
    await order.update({ status: 'PAID', paidAt: now }, { transaction: t });

    for (const item of order.items) {
      const supportDays = item.package?.supportDays || 7;
      await item.update(
        {
          accessGranted: true,
          supportExpiresAt: new Date(now.getTime() + supportDays * 86400000),
        },
        { transaction: t }
      );
      await Project.increment('salesCount', { by: 1, where: { id: item.projectId }, transaction: t });
    }

    const existingPayment = await Payment.findOne({ where: { orderId: order.id }, transaction: t });
    if (existingPayment) {
      await existingPayment.update(
        {
          razorpayOrderId: razorpayOrderId || existingPayment.razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature,
          paymentMethod,
          status: 'CAPTURED',
          verifiedVia,
          gatewayPayload,
          paidAt: now,
        },
        { transaction: t }
      );
    }

    const settings = await getSettingsMap();
    const prefix = settings.invoice_prefix || 'TXPH-INV';
    const existingInv = await Invoice.findOne({ where: { orderId: order.id }, transaction: t });
    if (!existingInv) {
      await Invoice.create(
        {
          invoiceNumber: `${prefix}-${new Date().getFullYear()}-${String(order.id).padStart(5, '0')}`,
          orderId: order.id,
          userId: order.userId,
          companyName: settings.company_name || 'TechXSolutions Academy',
          companyGstin: settings.company_gstin || '',
          companyAddress: settings.company_address || 'Ahmedabad, Gujarat, India',
          studentName: order.billingName || 'Student',
          studentEmail: order.billingEmail || '',
          studentAddress: order.billingAddress || '',
          taxableAmount: order.taxableAmount,
          cgstAmount: order.cgstAmount,
          sgstAmount: order.sgstAmount,
          igstAmount: order.igstAmount,
          totalAmount: order.totalAmount,
          issuedAt: now,
        },
        { transaction: t }
      );
    }

    // Clear user cart if items came from cart
    const cart = await Cart.findOne({ where: { userId: order.userId }, transaction: t });
    if (cart) {
      const projectIds = order.items.map((i) => i.projectId);
      await CartItem.destroy({ where: { cartId: cart.id, projectId: projectIds }, transaction: t });
    }

    return { order, alreadyProcessed: false };
  });
}

async function verifyCheckoutPayment(userId, payload, req) {
  const order = await Order.findOne({ where: { id: payload.orderId, userId } });
  if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');

  if (!razorpayAdapter.isConfigured) {
    throw new AppError(
      'Razorpay credentials are not configured on the server. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env to verify live Razorpay payments.',
      503,
      'PAYMENT_GATEWAY_NOT_CONFIGURED'
    );
  }

  if (order.razorpayOrderId !== payload.razorpayOrderId) {
    throw new AppError('Order ID mismatch', 400, 'ORDER_MISMATCH');
  }

  const valid = razorpayAdapter.verifyCheckoutSignature({
    razorpayOrderId: payload.razorpayOrderId,
    razorpayPaymentId: payload.razorpayPaymentId,
    razorpaySignature: payload.razorpaySignature,
  });

  if (!valid) {
    await Payment.update(
      { status: 'FAILED', failureReason: 'Invalid Razorpay signature' },
      { where: { orderId: order.id } }
    );
    await order.update({ status: 'FAILED' });
    throw new AppError('Payment signature verification failed', 400, 'INVALID_SIGNATURE');
  }

  const { order: paidOrder, alreadyProcessed } = await finalizePaidOrder({
    orderId: order.id,
    razorpayOrderId: payload.razorpayOrderId,
    razorpayPaymentId: payload.razorpayPaymentId,
    razorpaySignature: payload.razorpaySignature,
    verifiedVia: 'SIGNATURE',
  });

  if (!alreadyProcessed) {
    await notifyUser({
      userId,
      title: `Order ${paidOrder.orderNumber} Confirmed`,
      message: `Your payment of ₹${paidOrder.totalAmount} is verified. Your project downloads are now unlocked.`,
      category: 'PAYMENT',
      actionUrl: '/student/downloads',
      emailTemplateKey: 'ORDER_CONFIRMATION',
      templateVars: {
        fullName: paidOrder.billingName,
        orderNumber: paidOrder.orderNumber,
        totalAmount: paidOrder.totalAmount,
      },
    });
    await recordAudit({ actorId: userId, action: 'PAYMENT_VERIFIED', entityType: 'Order', entityId: paidOrder.id, req });
  }

  return paidOrder;
}

async function processWebhook(rawBody, signatureHeader) {
  if (!razorpayAdapter.isConfigured || !process.env.RAZORPAY_WEBHOOK_SECRET) {
    throw new AppError('Razorpay webhook secret is not configured', 503, 'WEBHOOK_NOT_CONFIGURED');
  }

  const isValid = razorpayAdapter.verifyWebhookSignature(rawBody, signatureHeader);
  const body = Buffer.isBuffer(rawBody) ? JSON.parse(rawBody.toString('utf8')) : rawBody;
  const eventId = body.id || `${body.event}_${body.created_at || Date.now()}`;

  const existing = await PaymentWebhookEvent.findOne({ where: { eventId } });
  if (existing && existing.processed) {
    return { duplicate: true, eventId };
  }

  const paymentEntity = body?.payload?.payment?.entity;
  const rzpOrderId = paymentEntity?.order_id || null;
  const rzpPaymentId = paymentEntity?.id || null;

  const eventRecord = existing || (await PaymentWebhookEvent.create({
    eventId,
    eventType: body.event || 'unknown',
    razorpayOrderId: rzpOrderId,
    razorpayPaymentId: rzpPaymentId,
    signatureValid: isValid,
    processed: false,
    payload: body,
  }));

  if (!isValid) {
    await eventRecord.update({ processingNotes: 'Invalid webhook signature' });
    throw new AppError('Invalid webhook signature', 400, 'INVALID_WEBHOOK_SIGNATURE');
  }

  if (body.event === 'payment.captured' || body.event === 'order.paid') {
    const order = await Order.findOne({ where: { razorpayOrderId: rzpOrderId } });
    if (order) {
      await finalizePaidOrder({
        orderId: order.id,
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        verifiedVia: 'WEBHOOK',
        paymentMethod: paymentEntity?.method || 'razorpay',
        gatewayPayload: paymentEntity,
      });
    }
  } else if (body.event === 'payment.failed') {
    const order = await Order.findOne({ where: { razorpayOrderId: rzpOrderId } });
    if (order && order.status === 'PENDING') {
      await order.update({ status: 'FAILED' });
      await Payment.update(
        { status: 'FAILED', failureReason: paymentEntity?.error_description || 'Payment failed' },
        { where: { orderId: order.id } }
      );
    }
  }

  await eventRecord.update({ processed: true, processingNotes: 'Processed successfully' });
  return { duplicate: false, eventId };
}

function streamInvoicePdf(invoice, order, res) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
  doc.pipe(res);

  doc.fillColor('#14213D').fontSize(20).text('TECHX PROJECTHUB', { align: 'left' });
  doc.fontSize(10).fillColor('#64748B').text(`${invoice.companyName} | ${invoice.companyAddress || ''}`);
  if (invoice.companyGstin) doc.text(`GSTIN: ${invoice.companyGstin}`);

  doc.moveDown();
  doc.fillColor('#0F172A').fontSize(14).text(`TAX INVOICE: ${invoice.invoiceNumber}`);
  doc.fontSize(10).fillColor('#475569').text(`Order Number: ${order.orderNumber}`);
  doc.text(`Issue Date (UTC): ${new Date(invoice.issuedAt).toISOString().slice(0, 10)}`);

  doc.moveDown();
  doc.fillColor('#0F172A').fontSize(11).text('Billed To:');
  doc.fontSize(10).fillColor('#334155').text(invoice.studentName);
  doc.text(invoice.studentEmail);
  if (invoice.studentAddress) doc.text(invoice.studentAddress);

  doc.moveDown(1.5);
  doc.fillColor('#14213D').fontSize(11).text('Purchased Project Items');
  doc.moveTo(50, doc.y + 4).lineTo(545, doc.y + 4).stroke('#E2E8F0');
  doc.moveDown(0.7);

  for (const item of order.items || []) {
    doc.fillColor('#0F172A').fontSize(10).text(`${item.projectTitleSnapshot} (${item.packageNameSnapshot})`, 50, doc.y, { continued: true });
    doc.text(`INR ${Number(item.finalPrice).toFixed(2)}`, { align: 'right' });
  }

  doc.moveDown();
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#E2E8F0');
  doc.moveDown(0.7);

  doc.fontSize(10).fillColor('#334155');
  doc.text(`Taxable Amount: INR ${Number(invoice.taxableAmount).toFixed(2)}`, { align: 'right' });
  if (Number(invoice.cgstAmount) > 0) {
    doc.text(`CGST (9%): INR ${Number(invoice.cgstAmount).toFixed(2)}`, { align: 'right' });
    doc.text(`SGST (9%): INR ${Number(invoice.sgstAmount).toFixed(2)}`, { align: 'right' });
  } else if (Number(invoice.igstAmount) > 0) {
    doc.text(`IGST (18%): INR ${Number(invoice.igstAmount).toFixed(2)}`, { align: 'right' });
  }
  doc.moveDown(0.5);
  doc.fontSize(12).fillColor('#14213D').text(`Total Paid: INR ${Number(invoice.totalAmount).toFixed(2)}`, { align: 'right' });

  doc.moveDown(2);
  doc.fontSize(9).fillColor('#64748B').text('This is a computer-generated GST invoice issued by TechXSolutions Academy.', { align: 'center' });
  doc.end();
}

module.exports = {
  createCheckoutOrder,
  verifyCheckoutPayment,
  processWebhook,
  finalizePaidOrder,
  streamInvoicePdf,
};
