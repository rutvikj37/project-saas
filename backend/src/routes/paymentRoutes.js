const express = require('express');
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrderSchema, verifyPaymentSchema } = require('../validators/schemas');

const router = express.Router();

router.post('/create-order', authenticate, validate(createOrderSchema), paymentController.createOrder);
router.post('/verify', authenticate, validate(verifyPaymentSchema), paymentController.verifyPayment);
router.post('/webhook', paymentController.handleWebhook);

module.exports = router;
