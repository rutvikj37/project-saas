const express = require('express');
const studentController = require('../controllers/studentController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { supportUpload } = require('../middleware/upload');
const { consultationBookingSchema, supportTicketSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate, requireRole('STUDENT', 'ADMIN'));

router.get('/dashboard', studentController.getDashboard);
router.get('/purchases', studentController.listPurchases);
router.get('/purchases/:id', studentController.getPurchaseById);
router.get('/downloads', studentController.getDownloads);
router.post('/downloads/bundle/:orderItemId', studentController.requestBundleDownload);
router.post('/downloads/:fileId', studentController.requestFileDownload);

router.get('/orders', studentController.listOrders);
router.get('/orders/:id', studentController.getOrderById);
router.get('/orders/:id/invoice', studentController.downloadOrderInvoice);
router.post('/orders/:id/refund', studentController.requestRefund);
router.get('/payments', studentController.listPayments);

router.get('/consultations', studentController.listConsultations);
router.post('/consultations', validate(consultationBookingSchema), studentController.bookConsultation);
router.put('/consultations/:id/reschedule', studentController.rescheduleConsultation);
router.put('/consultations/:id/cancel', studentController.cancelConsultation);
router.post('/consultations/:id/feedback', studentController.submitConsultationFeedback);

router.get('/support', studentController.listSupportTickets);
router.post('/support', supportUpload.single('attachment'), validate(supportTicketSchema), studentController.createSupportTicket);
router.post('/support/:id/messages', supportUpload.single('attachment'), studentController.replySupportTicket);

router.get('/certificates', studentController.listCertificates);
router.get('/certificates/:id/pdf', studentController.downloadCertificatePdf);

router.get('/wishlist', studentController.getWishlist);
router.post('/wishlist', studentController.toggleWishlist);

router.get('/cart', studentController.getCart);
router.post('/cart', studentController.addToCart);
router.delete('/cart/:itemId', studentController.removeFromCart);

router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);
router.put('/notifications/:id/read', studentController.markNotificationRead);

module.exports = router;
