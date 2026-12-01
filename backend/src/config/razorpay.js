const crypto = require('crypto');
const Razorpay = require('razorpay');
const env = require('./env');

let client = null;
if (env.razorpay.isConfigured) {
  client = new Razorpay({
    key_id: env.razorpay.keyId,
    key_secret: env.razorpay.keySecret,
  });
}

function verifyCheckoutSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  if (!env.razorpay.keySecret) return false;
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', env.razorpay.keySecret).update(body).digest('hex');
  const sigBuf = Buffer.from(String(razorpaySignature || ''));
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function verifyWebhookSignature(rawBody, signatureHeader) {
  if (!env.razorpay.webhookSecret) return false;
  const payload = Buffer.isBuffer(rawBody) ? rawBody : JSON.stringify(rawBody);
  const expected = crypto.createHmac('sha256', env.razorpay.webhookSecret).update(payload).digest('hex');
  const sigBuf = Buffer.from(String(signatureHeader || ''));
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

module.exports = {
  client,
  isConfigured: env.razorpay.isConfigured,
  keyId: env.razorpay.keyId,
  verifyCheckoutSignature,
  verifyWebhookSignature,
};
