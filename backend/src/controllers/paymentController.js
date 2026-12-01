const { sendSuccess, asyncHandler } = require('../utils/response');
const paymentService = require('../services/paymentService');

const createOrder = asyncHandler(async (req, res) => {
  const result = await paymentService.createCheckoutOrder(req.user.id, req.body, req);
  return sendSuccess(res, result, 'Order created', 201);
});

const verifyPayment = asyncHandler(async (req, res) => {
  const order = await paymentService.verifyCheckoutPayment(req.user.id, req.body, req);
  return sendSuccess(res, order, 'Payment verified and project access granted');
});

const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const result = await paymentService.processWebhook(req.rawBody || req.body, signature);
  return sendSuccess(res, result, 'Webhook processed');
});

module.exports = { createOrder, verifyPayment, handleWebhook };
