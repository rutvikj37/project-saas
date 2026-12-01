const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.RAZORPAY_KEY_ID = 'rzp_test_unit_key';
process.env.RAZORPAY_KEY_SECRET = 'rzp_test_unit_secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_test_webhook_secret';

const storage = require('../config/storage');
const razorpayAdapter = require('../config/razorpay');
const app = require('../app');

describe('TechX ProjectHub Backend Security & Core API', () => {
  it('returns healthy status on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.service, 'TechX ProjectHub API');
  });

  it('rejects unauthenticated access to /api/student/dashboard with 401', async () => {
    const res = await request(app).get('/api/student/dashboard');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'UNAUTHORIZED');
  });

  it('rejects unauthenticated access to /api/admin/dashboard with 401', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('creates and verifies short-lived signed download tokens and rejects tampered tokens', () => {
    const token = storage.createSignedDownloadToken({
      mode: 'SINGLE_FILE',
      userId: 42,
      fileId: 7,
    }, 120);

    const decoded = storage.verifySignedDownloadToken(token);
    assert.ok(decoded);
    assert.equal(decoded.userId, 42);
    assert.equal(decoded.fileId, 7);

    const [data, sig] = token.split('.');
    const tampered = `${data}.${sig.slice(0, -2)}xx`;
    assert.equal(storage.verifySignedDownloadToken(tampered), null);
  });

  it('rejects expired download tokens', () => {
    const expiredToken = storage.createSignedDownloadToken({ userId: 1, fileId: 1 }, -10);
    assert.equal(storage.verifySignedDownloadToken(expiredToken), null);
  });

  it('verifies Razorpay checkout HMAC-SHA256 signatures accurately', () => {
    const orderId = 'order_test_123';
    const paymentId = 'pay_test_456';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(
      razorpayAdapter.verifyCheckoutSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
      }),
      true
    );

    assert.equal(
      razorpayAdapter.verifyCheckoutSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: '0'.repeat(64),
      }),
      false
    );
  });

  it('prevents path traversal on local storage resolution', () => {
    assert.throws(() => storage.resolveSafeLocalPath('../../etc/passwd'), /Invalid storage path/);
  });

  it('validates registration payload with Zod before hitting DB', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'A',
      email: 'not-an-email',
      password: 'weak',
      confirmPassword: 'other',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(res.body.details));
  });
});
