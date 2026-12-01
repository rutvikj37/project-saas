const { Op } = require('sequelize');
const { sendSuccess, sendPaginated, asyncHandler } = require('../utils/response');
const projectService = require('../services/projectService');
const consultationService = require('../services/consultationService');
const certificateService = require('../services/certificateService');
const { sendEmail } = require('../config/mailer');
const {
  Category,
  ProgrammingLanguage,
  Project,
  ProjectPackage,
  Testimonial,
  WebsitePage,
  WebsiteBanner,
  Setting,
  User,
} = require('../models');

const listProjects = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12 } = req.query;
  const { rows, total } = await projectService.listPublicProjects(req.query);
  return sendPaginated(res, rows, total, page, limit, 'Projects fetched');
});

const getProjectBySlug = asyncHandler(async (req, res) => {
  const project = await projectService.getPublicProjectBySlug(req.params.slug);
  return sendSuccess(res, project, 'Project details fetched');
});

const getFeaturedProjects = asyncHandler(async (req, res) => {
  const { rows } = await projectService.listPublicProjects({ featured: true, limit: 8 });
  return sendSuccess(res, rows, 'Featured projects fetched');
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.findAll({
    where: { isActive: true },
    order: [['displayOrder', 'ASC'], ['name', 'ASC']],
  });
  const counts = await Project.findAll({
    where: { status: 'PUBLISHED' },
    attributes: ['categoryId', [Project.sequelize.fn('COUNT', Project.sequelize.col('id')), 'projectCount']],
    group: ['categoryId'],
    raw: true,
  });
  const countMap = Object.fromEntries(counts.map((c) => [c.categoryId, Number(c.projectCount)]));
  const data = categories.map((c) => ({ ...c.toJSON(), projectCount: countMap[c.id] || 0 }));
  return sendSuccess(res, data, 'Categories fetched');
});

const getLanguages = asyncHandler(async (req, res) => {
  const languages = await ProgrammingLanguage.findAll({
    where: { isActive: true },
    order: [['displayOrder', 'ASC'], ['name', 'ASC']],
  });
  const counts = await Project.findAll({
    where: { status: 'PUBLISHED' },
    attributes: ['languageId', [Project.sequelize.fn('COUNT', Project.sequelize.col('id')), 'projectCount']],
    group: ['languageId'],
    raw: true,
  });
  const countMap = Object.fromEntries(counts.map((c) => [c.languageId, Number(c.projectCount)]));
  const data = languages.map((l) => ({ ...l.toJSON(), projectCount: countMap[l.id] || 0 }));
  return sendSuccess(res, data, 'Programming languages fetched');
});

const getTestimonials = asyncHandler(async (req, res) => {
  const rows = await Testimonial.findAll({
    where: { isActive: true },
    order: [['isFeatured', 'DESC'], ['createdAt', 'DESC']],
  });
  return sendSuccess(res, rows, 'Testimonials fetched');
});

const getFaqs = asyncHandler(async (req, res) => {
  const page = await WebsitePage.findOne({ where: { slug: 'faqs', isPublished: true } });
  const faqs = page?.structuredData || [];
  return sendSuccess(res, faqs, 'FAQs fetched');
});

const getPageBySlug = asyncHandler(async (req, res) => {
  const page = await WebsitePage.findOne({ where: { slug: req.params.slug, isPublished: true } });
  if (!page) {
    return res.status(404).json({ success: false, message: 'Page not found' });
  }
  return sendSuccess(res, page, 'Page fetched');
});

const getHomeCms = asyncHandler(async (req, res) => {
  const [banners, publicSettings] = await Promise.all([
    WebsiteBanner.findAll({ where: { isActive: true }, order: [['displayOrder', 'ASC']] }),
    Setting.findAll({ where: { isPublic: true } }),
  ]);
  const settingsMap = Object.fromEntries(publicSettings.map((s) => [s.settingKey, s.settingValue]));
  return sendSuccess(res, { banners, settings: settingsMap }, 'CMS data fetched');
});

const getConsultationSlots = asyncHandler(async (req, res) => {
  const slots = await consultationService.listAvailableSlots(req.query.dateFrom);
  return sendSuccess(res, slots, 'Available consultation slots fetched');
});

const bookPublicConsultation = asyncHandler(async (req, res) => {
  const booking = await consultationService.createConsultationBooking(req.body, req.user || null, req);
  return sendSuccess(res, booking, 'Consultation booked successfully', 201);
});

const submitContactForm = asyncHandler(async (req, res) => {
  const { name, email, mobile, subject, message } = req.body;
  const adminEmail = 'support@techxprojecthub.in';
  await sendEmail({
    to: adminEmail,
    subject: `[Contact Inquiry] ${subject}`,
    text: `From: ${name} (${email}, ${mobile || 'N/A'})\n\n${message}`,
    html: `<p><strong>From:</strong> ${name} (${email}, ${mobile || 'N/A'})</p><p>${message}</p>`,
  });
  return sendSuccess(res, { submitted: true }, 'Thank you! Your inquiry has been received by TechX ProjectHub.');
});

const verifyCertificate = asyncHandler(async (req, res) => {
  const data = await certificateService.verifyCertificatePublic(req.params.certificateCode, req);
  return sendSuccess(res, data, 'Certificate verification complete');
});

const renderProjectSvg = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').replace(/\.svg$/i, '');
  const project = await Project.findOne({
    where: { slug },
    include: [{ model: ProgrammingLanguage, as: 'language' }, { model: Category, as: 'category' }],
  });

  const title = (project?.title || slug.replace(/-/g, ' ').toUpperCase()).slice(0, 42);
  const lang = project?.language?.name || 'Software';
  const color = project?.language?.colorHex || '#2563EB';
  const code = project?.projectCode || 'TECHX-PROJECT';
  const cat = project?.category?.name || 'Academic Software';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <rect width="800" height="450" fill="#14213D" rx="16"/>
  <rect x="28" y="28" width="744" height="394" rx="12" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
  <rect x="28" y="28" width="744" height="52" rx="12" fill="#0F172A"/>
  <circle cx="58" cy="54" r="7" fill="#EF4444"/>
  <circle cx="80" cy="54" r="7" fill="#F59E0B"/>
  <circle cx="102" cy="54" r="7" fill="#16A34A"/>
  <text x="132" y="59" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="600">${code} • ${cat}</text>
  <rect x="58" y="114" width="140" height="32" rx="16" fill="${color}"/>
  <text x="128" y="135" fill="#FFFFFF" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="700">${lang}</text>
  <text x="58" y="195" fill="#F8FAFC" font-family="Inter,Arial,sans-serif" font-size="30" font-weight="700">${title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
  <text x="58" y="232" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="16">Source Code • Database Script • Project Report • PPT Deck</text>
  <rect x="58" y="274" width="210" height="106" rx="10" fill="#0F172A" stroke="#334155"/>
  <text x="76" y="306" fill="#38BDF8" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="700">ARCHITECTURE</text>
  <text x="76" y="332" fill="#E2E8F0" font-family="Inter,Arial,sans-serif" font-size="14">Modular &amp; Validated</text>
  <text x="76" y="356" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="12">College Submission Ready</text>
  <rect x="292" y="274" width="210" height="106" rx="10" fill="#0F172A" stroke="#334155"/>
  <text x="310" y="306" fill="#A78BFA" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="700">DELIVERABLES</text>
  <text x="310" y="332" fill="#E2E8F0" font-family="Inter,Arial,sans-serif" font-size="14">Code + SQL + Docs + PPT</text>
  <text x="310" y="356" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="12">Instant Secure Download</text>
  <rect x="526" y="274" width="210" height="106" rx="10" fill="#0F172A" stroke="#334155"/>
  <text x="544" y="306" fill="#4ADE80" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="700">TECHX PROJECTHUB</text>
  <text x="544" y="332" fill="#E2E8F0" font-family="Inter,Arial,sans-serif" font-size="14">TechXSolutions Academy</text>
  <text x="544" y="356" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="12">Optional Expert Guidance</text>
</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

const renderDiagramSvg = asyncHandler(async (req, res) => {
  const name = String(req.params.name || '').replace(/\.svg$/i, '');
  const isEr = name.endsWith('-er');
  const title = isEr ? 'ENTITY RELATIONSHIP DIAGRAM (SAMPLE PREVIEW)' : 'SYSTEM ARCHITECTURE DIAGRAM (SAMPLE PREVIEW)';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
  <rect width="800" height="420" fill="#F8FAFC" rx="12"/>
  <rect x="20" y="20" width="760" height="380" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
  <text x="400" y="58" text-anchor="middle" fill="#14213D" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700">${title}</text>
  <rect x="70" y="130" width="180" height="110" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
  <text x="160" y="175" text-anchor="middle" fill="#1E3A8A" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700">${isEr ? 'USERS / ACTORS' : 'CLIENT UI LAYER'}</text>
  <text x="160" y="200" text-anchor="middle" fill="#475569" font-family="Inter,Arial,sans-serif" font-size="12">${isEr ? 'PK id, role, auth' : 'Responsive Views'}</text>
  <line x1="250" y1="185" x2="310" y2="185" stroke="#64748B" stroke-width="2"/>
  <rect x="310" y="130" width="180" height="110" rx="10" fill="#F5F3FF" stroke="#7C3AED" stroke-width="2"/>
  <text x="400" y="175" text-anchor="middle" fill="#5B21B6" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700">${isEr ? 'CORE MODULES' : 'API & SERVICE LAYER'}</text>
  <text x="400" y="200" text-anchor="middle" fill="#475569" font-family="Inter,Arial,sans-serif" font-size="12">${isEr ? 'FK relations & rules' : 'Auth, Validation, Logic'}</text>
  <line x1="490" y1="185" x2="550" y2="185" stroke="#64748B" stroke-width="2"/>
  <rect x="550" y="130" width="180" height="110" rx="10" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/>
  <text x="640" y="175" text-anchor="middle" fill="#166534" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700">${isEr ? 'REPORTS & LOGS' : 'DATABASE & STORAGE'}</text>
  <text x="640" y="200" text-anchor="middle" fill="#475569" font-family="Inter,Arial,sans-serif" font-size="12">${isEr ? 'Audit & Analytics' : 'Normalized MySQL / Store'}</text>
  <text x="400" y="340" text-anchor="middle" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="12">Full editable high-resolution diagrams included inside the project documentation package.</text>
</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

module.exports = {
  listProjects,
  getProjectBySlug,
  getFeaturedProjects,
  getCategories,
  getLanguages,
  getTestimonials,
  getFaqs,
  getPageBySlug,
  getHomeCms,
  getConsultationSlots,
  bookPublicConsultation,
  submitContactForm,
  verifyCertificate,
  renderProjectSvg,
  renderDiagramSvg,
};
