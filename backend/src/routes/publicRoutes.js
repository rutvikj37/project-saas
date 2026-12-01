const express = require('express');
const publicController = require('../controllers/publicController');
const { optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { consultationBookingSchema, contactSchema } = require('../validators/schemas');

const router = express.Router();

router.get('/projects', publicController.listProjects);
router.get('/projects/:slug', publicController.getProjectBySlug);
router.get('/featured-projects', publicController.getFeaturedProjects);
router.get('/categories', publicController.getCategories);
router.get('/languages', publicController.getLanguages);
router.get('/testimonials', publicController.getTestimonials);
router.get('/faqs', publicController.getFaqs);
router.get('/pages/:slug', publicController.getPageBySlug);
router.get('/cms/home', publicController.getHomeCms);
router.get('/consultations/slots', publicController.getConsultationSlots);
router.post('/consultations', optionalAuth, validate(consultationBookingSchema), publicController.bookPublicConsultation);
router.post('/contact', validate(contactSchema), publicController.submitContactForm);
router.get('/certificates/verify/:certificateCode', publicController.verifyCertificate);
router.get('/media/project-thumb/:slug', publicController.renderProjectSvg);
router.get('/media/diagram/:name', publicController.renderDiagramSvg);

module.exports = router;
