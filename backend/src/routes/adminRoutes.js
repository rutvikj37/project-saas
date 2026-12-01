const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { requireRole, requirePermission } = require('../middleware/rbac');
const { projectFileUpload } = require('../middleware/upload');

const router = express.Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/dashboard', requirePermission('dashboard.view'), adminController.getDashboard);

// Projects
router.get('/projects', requirePermission('projects.view'), adminController.listProjects);
router.get('/projects/:id', requirePermission('projects.view'), adminController.getProjectById);
router.post('/projects', requirePermission('projects.manage'), adminController.createProject);
router.put('/projects/:id', requirePermission('projects.manage'), adminController.updateProject);
router.patch('/projects/:id/status', requirePermission('projects.manage'), adminController.changeProjectStatus);
router.post('/projects/:id/duplicate', requirePermission('projects.manage'), adminController.duplicateProject);
router.delete('/projects/:id', requirePermission('projects.manage'), adminController.deleteProject);
router.post('/projects/:id/files', requirePermission('projects.manage'), projectFileUpload.single('file'), adminController.uploadProjectFile);
router.delete('/projects/files/:fileId', requirePermission('projects.manage'), adminController.deleteProjectFile);

// Categories & Languages
router.post('/categories', requirePermission('projects.manage'), adminController.saveCategory);
router.put('/categories/:id', requirePermission('projects.manage'), adminController.saveCategory);
router.delete('/categories/:id', requirePermission('projects.manage'), adminController.deleteCategory);
router.post('/languages', requirePermission('projects.manage'), adminController.saveLanguage);
router.put('/languages/:id', requirePermission('projects.manage'), adminController.saveLanguage);
router.delete('/languages/:id', requirePermission('projects.manage'), adminController.deleteLanguage);

// Students
router.get('/students', requirePermission('students.view'), adminController.listStudents);
router.get('/students/:id', requirePermission('students.view'), adminController.getStudentDetails);
router.patch('/students/:id/status', requirePermission('students.manage'), adminController.updateStudentStatus);

// Orders, Payments, Refunds
router.get('/orders', requirePermission('orders.view'), adminController.listOrders);
router.get('/orders/:id/invoice', requirePermission('orders.view'), adminController.adminDownloadInvoice);
router.get('/payments', requirePermission('payments.view'), adminController.listPayments);
router.get('/refunds', requirePermission('refunds.manage'), adminController.listRefunds);
router.put('/refunds/:id', requirePermission('refunds.manage'), adminController.processRefund);

// Consultations & Slots
router.get('/consultations', requirePermission('consultations.view'), adminController.listConsultations);
router.put('/consultations/:id', requirePermission('consultations.manage'), adminController.updateConsultation);
router.get('/consultation-slots', requirePermission('consultations.view'), adminController.listSlots);
router.post('/consultation-slots', requirePermission('consultations.manage'), adminController.createSlot);
router.delete('/consultation-slots/:id', requirePermission('consultations.manage'), adminController.deleteSlot);

// Support
router.get('/support', requirePermission('support.view'), adminController.listSupportTickets);
router.put('/support/:id', requirePermission('support.manage'), adminController.replyAndUpdateTicket);

// Certificates
router.get('/certificates', requirePermission('certificates.view'), adminController.listCertificates);
router.post('/certificates', requirePermission('certificates.manage'), adminController.issueCertificate);
router.patch('/certificates/:id/status', requirePermission('certificates.manage'), adminController.updateCertificateStatus);

// Team & RBAC
router.get('/team', requirePermission('team.manage'), adminController.listTeamAndRoles);
router.post('/team', requirePermission('team.manage'), adminController.createTeamMember);

// Coupons, Testimonials, CMS, Notifications, Reports, Settings
router.get('/coupons', requirePermission('cms.manage'), adminController.listCoupons);
router.post('/coupons', requirePermission('cms.manage'), adminController.saveCoupon);
router.put('/coupons/:id', requirePermission('cms.manage'), adminController.saveCoupon);

router.get('/testimonials', requirePermission('cms.manage'), adminController.listTestimonials);
router.post('/testimonials', requirePermission('cms.manage'), adminController.saveTestimonial);
router.put('/testimonials/:id', requirePermission('cms.manage'), adminController.saveTestimonial);

router.get('/cms', requirePermission('cms.manage'), adminController.getCmsContent);
router.put('/cms/pages/:id', requirePermission('cms.manage'), adminController.updateCmsPage);
router.post('/cms/banners', requirePermission('cms.manage'), adminController.saveBanner);
router.put('/cms/banners/:id', requirePermission('cms.manage'), adminController.saveBanner);
router.put('/notification-templates/:id', requirePermission('settings.manage'), adminController.updateNotificationTemplate);

router.get('/reports', requirePermission('reports.view'), adminController.getReports);
router.get('/settings', requirePermission('settings.manage'), adminController.getSettings);
router.put('/settings', requirePermission('settings.manage'), adminController.updateSettings);

module.exports = router;
