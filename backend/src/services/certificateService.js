const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const crypto = require('crypto');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { notifyUser } = require('./notificationService');
const { recordAudit } = require('../middleware/auditLog');
const { Certificate, CertificateVerification, User, Project, Consultation, Order, OrderItem } = require('../models');

async function issueCertificate({ userId, projectId, orderId = null, consultationId = null, certificateType, serviceCompletedLabel, authorizedSignatory }, adminUserId, req) {
  const student = await User.findByPk(userId);
  if (!student) throw new AppError('Student not found', 404, 'STUDENT_NOT_FOUND');

  const project = await Project.findByPk(projectId);
  if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');

  // Verify genuine service delivery before issuing certificate
  if (certificateType === 'PROJECT_EXPLANATION_CONSULTATION' && consultationId) {
    const cons = await Consultation.findOne({ where: { id: consultationId, userId, status: 'COMPLETED' } });
    if (!cons) {
      throw new AppError('Consultation must be marked COMPLETED before issuing consultation certificate', 400, 'SERVICE_NOT_COMPLETED');
    }
  } else if (orderId) {
    const paidOrder = await Order.findOne({
      where: { id: orderId, userId, status: 'PAID' },
      include: [{ model: OrderItem, as: 'items', where: { projectId }, required: true }],
    });
    if (!paidOrder) {
      throw new AppError('Paid project order not found for this student and project', 400, 'ELIGIBLE_ORDER_REQUIRED');
    }
  } else if (consultationId) {
    const cons = await Consultation.findOne({ where: { id: consultationId, userId, status: 'COMPLETED' } });
    if (!cons) throw new AppError('Completed consultation required', 400, 'SERVICE_NOT_COMPLETED');
  } else {
    throw new AppError('Either a completed consultationId or a paid orderId is required to issue a certificate', 400, 'ELIGIBILITY_PROOF_REQUIRED');
  }

  const code = `TXPH-CERT-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
  const cert = await Certificate.create({
    certificateCode: code,
    userId,
    projectId,
    orderId: orderId || null,
    consultationId: consultationId || null,
    certificateType,
    studentNameSnapshot: student.fullName,
    projectNameSnapshot: project.title,
    serviceCompletedLabel: serviceCompletedLabel || 'Project Explanation & Technical Assistance Completion',
    companyName: 'TechXSolutions Academy',
    authorizedSignatory: authorizedSignatory || 'Director, TechXSolutions Academy',
    status: 'ISSUED',
    issueDate: new Date().toISOString().slice(0, 10),
    approvedBy: adminUserId,
  });

  await notifyUser({
    userId,
    title: `Certificate Issued: ${cert.certificateCode}`,
    message: `Your company-issued service certificate for ${project.title} is now available.`,
    category: 'CERTIFICATE',
    actionUrl: '/student/certificates',
    emailTemplateKey: 'CERTIFICATE_ISSUED',
    templateVars: {
      fullName: student.fullName,
      certificateCode: cert.certificateCode,
      projectTitle: project.title,
    },
  });

  await recordAudit({ actorId: adminUserId, action: 'CERTIFICATE_ISSUED', entityType: 'Certificate', entityId: cert.id, req });
  return cert;
}

async function verifyCertificatePublic(certificateCode, req) {
  const cert = await Certificate.findOne({
    where: { certificateCode },
    include: [{ model: Project, as: 'project', attributes: ['id', 'title', 'slug'] }],
  });

  if (!cert) {
    throw new AppError('Certificate not found', 404, 'CERTIFICATE_NOT_FOUND');
  }

  const result = cert.status === 'REVOKED' ? 'REVOKED' : 'VALID';
  await CertificateVerification.create({
    certificateId: cert.id,
    verifiedIp: req.ip,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 480),
    verificationResult: result,
    verifiedAt: new Date(),
  });

  return {
    certificateCode: cert.certificateCode,
    status: cert.status,
    isValid: result === 'VALID',
    studentName: cert.studentNameSnapshot,
    projectName: cert.projectNameSnapshot,
    serviceCompleted: cert.serviceCompletedLabel,
    certificateType: cert.certificateType,
    issueDate: cert.issueDate,
    companyName: cert.companyName,
    authorizedSignatory: cert.authorizedSignatory,
    disclaimerText: cert.disclaimerText,
    revokedReason: cert.revokedReason,
  };
}

async function streamCertificatePdf(cert, res) {
  const verifyUrl = `${env.appUrl}/verify-certificate/${cert.certificateCode}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 120, margin: 1 });
  const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${cert.certificateCode}.pdf"`);
  doc.pipe(res);

  // Outer border
  doc.rect(20, 20, 802, 555).lineWidth(4).stroke('#14213D');
  doc.rect(30, 30, 782, 535).lineWidth(1).stroke('#2563EB');

  doc.moveDown(1.2);
  doc.fillColor('#2563EB').fontSize(13).text('TECHXSOLUTIONS ACADEMY • TECHX PROJECTHUB', { align: 'center' });
  doc.moveDown(0.5);
  doc.fillColor('#14213D').fontSize(28).text('CERTIFICATE OF SERVICE COMPLETION', { align: 'center' });

  doc.moveDown(1);
  doc.fillColor('#64748B').fontSize(13).text('This is to certify that', { align: 'center' });
  doc.moveDown(0.5);
  doc.fillColor('#0F172A').fontSize(26).text(cert.studentNameSnapshot, { align: 'center' });

  doc.moveDown(0.6);
  doc.fillColor('#334155').fontSize(13).text('has successfully completed the following technical service:', { align: 'center' });
  doc.moveDown(0.4);
  doc.fillColor('#7C3AED').fontSize(16).text(cert.serviceCompletedLabel, { align: 'center' });
  doc.moveDown(0.3);
  doc.fillColor('#0F172A').fontSize(14).text(`Project: ${cert.projectNameSnapshot}`, { align: 'center' });

  doc.moveDown(1.5);
  doc.fillColor('#475569').fontSize(11).text(`Certificate ID: ${cert.certificateCode}   |   Issue Date: ${cert.issueDate}`, { align: 'center' });
  if (cert.status === 'REVOKED') {
    doc.moveDown(0.4);
    doc.fillColor('#DC2626').fontSize(16).text('STATUS: REVOKED', { align: 'center' });
  }

  // QR & Signatory
  doc.image(qrBuffer, 80, 415, { width: 95 });
  doc.fontSize(8).fillColor('#64748B').text('Scan to verify', 80, 515, { width: 95, align: 'center' });

  doc.fontSize(12).fillColor('#14213D').text(cert.authorizedSignatory, 520, 465, { width: 240, align: 'center' });
  doc.moveTo(540, 460).lineTo(740, 460).stroke('#94A3B8');
  doc.fontSize(9).fillColor('#64748B').text(cert.companyName, 520, 483, { width: 240, align: 'center' });

  doc.fontSize(8).fillColor('#64748B').text(cert.disclaimerText, 50, 535, { width: 740, align: 'center' });
  doc.end();
}

module.exports = { issueCertificate, verifyCertificatePublic, streamCertificatePdf };
