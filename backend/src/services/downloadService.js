const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const AppError = require('../utils/AppError');
const storage = require('../config/storage');
const { Order, OrderItem, Project, ProjectFile, DownloadLog, Setting } = require('../models');

const TIER_RANK = { BASIC: 1, GUIDED: 2, PREMIUM: 3 };

async function getEntitledPurchasesForStudent(userId) {
  const orderItems = await OrderItem.findAll({
    where: { accessGranted: true },
    include: [
      {
        model: Order,
        as: 'order',
        where: { userId, status: 'PAID' },
        required: true,
      },
      {
        model: Project,
        as: 'project',
        include: [{ model: ProjectFile, as: 'files', where: { isActive: true }, required: false }],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  const logs = await DownloadLog.findAll({
    where: { userId },
    include: [{ model: Project, as: 'project', attributes: ['id', 'title'] }, { model: ProjectFile, as: 'file', attributes: ['id', 'fileName', 'fileCategory'] }],
    order: [['downloadedAt', 'DESC']],
    limit: 50,
  });

  const purchases = orderItems.map((oi) => {
    const plain = oi.toJSON();
    const myRank = TIER_RANK[plain.packageTier] || 1;
    const entitledFiles = (plain.project?.files || []).filter((f) => (TIER_RANK[f.minPackageTier] || 1) <= myRank);
    return {
      orderItemId: plain.id,
      orderId: plain.orderId,
      orderNumber: plain.order.orderNumber,
      purchasedAt: plain.order.paidAt || plain.order.createdAt,
      packageTier: plain.packageTier,
      packageName: plain.packageNameSnapshot,
      consultationsEntitled: plain.consultationsEntitled,
      consultationsUsed: plain.consultationsUsed,
      project: {
        id: plain.project.id,
        title: plain.project.title,
        slug: plain.project.slug,
        thumbnailUrl: plain.project.thumbnailUrl,
      },
      files: entitledFiles,
    };
  });

  return { purchases, history: logs };
}

async function authorizeFileDownload(userId, fileId) {
  const file = await ProjectFile.findOne({ where: { id: fileId, isActive: true }, include: [{ model: Project, as: 'project' }] });
  if (!file) throw new AppError('File not found', 404, 'FILE_NOT_FOUND');

  const orderItems = await OrderItem.findAll({
    where: { projectId: file.projectId, accessGranted: true },
    include: [{ model: Order, as: 'order', where: { userId, status: 'PAID' }, required: true }],
  });

  if (!orderItems.length) {
    throw new AppError('You have not purchased access to this project', 403, 'DOWNLOAD_FORBIDDEN');
  }

  const requiredRank = TIER_RANK[file.minPackageTier] || 1;
  const matchingItem = orderItems.find((oi) => (TIER_RANK[oi.packageTier] || 1) >= requiredRank);
  if (!matchingItem) {
    throw new AppError(`This file requires the ${file.minPackageTier} package or higher`, 403, 'PACKAGE_TIER_REQUIRED');
  }

  const limitSetting = await Setting.findOne({ where: { settingKey: 'default_file_download_limit' } });
  const maxAllowed = file.maxDownloads ?? (limitSetting ? Number(limitSetting.settingValue) : 0);
  if (maxAllowed > 0) {
    const count = await DownloadLog.count({ where: { userId, orderItemId: matchingItem.id, fileId: file.id } });
    if (count >= maxAllowed) {
      throw new AppError(`Download limit (${maxAllowed}) reached for this file`, 429, 'DOWNLOAD_LIMIT_REACHED');
    }
  }

  const ttlSetting = await Setting.findOne({ where: { settingKey: 'signed_url_ttl_seconds' } });
  const ttl = ttlSetting ? Number(ttlSetting.settingValue) : 300;
  const token = storage.createSignedDownloadToken(
    {
      mode: 'SINGLE_FILE',
      userId,
      orderId: matchingItem.orderId,
      orderItemId: matchingItem.id,
      projectId: file.projectId,
      fileId: file.id,
    },
    ttl
  );

  return { token, expiresInSeconds: ttl, fileName: file.fileName };
}

async function authorizeBundleDownload(userId, orderItemId) {
  const item = await OrderItem.findOne({
    where: { id: orderItemId, accessGranted: true },
    include: [
      { model: Order, as: 'order', where: { userId, status: 'PAID' }, required: true },
      { model: Project, as: 'project', include: [{ model: ProjectFile, as: 'files', where: { isActive: true }, required: false }] },
    ],
  });

  if (!item) throw new AppError('Entitled purchase not found', 403, 'DOWNLOAD_FORBIDDEN');

  const myRank = TIER_RANK[item.packageTier] || 1;
  const entitledFiles = (item.project?.files || []).filter((f) => (TIER_RANK[f.minPackageTier] || 1) <= myRank);
  if (!entitledFiles.length) throw new AppError('No active files available for this package', 404, 'NO_FILES_AVAILABLE');

  const ttl = 300;
  const token = storage.createSignedDownloadToken(
    {
      mode: 'BUNDLE_ZIP',
      userId,
      orderId: item.orderId,
      orderItemId: item.id,
      projectId: item.projectId,
    },
    ttl
  );

  return { token, expiresInSeconds: ttl, fileName: `${item.project.slug}-bundle.zip` };
}

async function streamBySignedToken(token, req, res) {
  const payload = storage.verifySignedDownloadToken(token);
  if (!payload) throw new AppError('Download link is invalid or expired. Please request a fresh download.', 403, 'INVALID_DOWNLOAD_TOKEN');

  if (payload.mode === 'SINGLE_FILE') {
    const file = await ProjectFile.findByPk(payload.fileId);
    if (!file || !file.isActive) throw new AppError('File unavailable', 404, 'FILE_NOT_FOUND');

    const fullPath = storage.resolveSafeLocalPath(file.storageKey);
    if (!fs.existsSync(fullPath)) throw new AppError('File missing on storage', 404, 'STORAGE_FILE_MISSING');

    await DownloadLog.create({
      userId: payload.userId,
      orderId: payload.orderId,
      orderItemId: payload.orderItemId,
      projectId: payload.projectId,
      fileId: file.id,
      downloadType: 'SINGLE_FILE',
      ipAddress: req.ip,
      userAgent: String(req.headers['user-agent'] || '').slice(0, 480),
      downloadedAt: new Date(),
    });

    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(file.fileName)}"`);
    return fs.createReadStream(fullPath).pipe(res);
  }

  // BUNDLE_ZIP
  const item = await OrderItem.findOne({
    where: { id: payload.orderItemId, accessGranted: true },
    include: [
      { model: Order, as: 'order', where: { userId: payload.userId, status: 'PAID' }, required: true },
      { model: Project, as: 'project', include: [{ model: ProjectFile, as: 'files', where: { isActive: true }, required: false }] },
    ],
  });
  if (!item) throw new AppError('Unauthorized bundle download', 403, 'DOWNLOAD_FORBIDDEN');

  const myRank = TIER_RANK[item.packageTier] || 1;
  const entitledFiles = (item.project?.files || []).filter((f) => (TIER_RANK[f.minPackageTier] || 1) <= myRank);

  await DownloadLog.create({
    userId: payload.userId,
    orderId: payload.orderId,
    orderItemId: payload.orderItemId,
    projectId: payload.projectId,
    fileId: null,
    downloadType: 'BUNDLE_ZIP',
    ipAddress: req.ip,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 480),
    downloadedAt: new Date(),
  });

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${item.project.slug}-package.zip"`);

  const archive = archiver('zip', { zlib: { level: 6 } });
  archive.on('error', (err) => {
    throw err;
  });
  archive.pipe(res);

  for (const f of entitledFiles) {
    const filePath = storage.resolveSafeLocalPath(f.storageKey);
    if (fs.existsSync(filePath)) {
      archive.file(filePath, { name: f.fileName });
    }
  }
  await archive.finalize();
}

module.exports = {
  getEntitledPurchasesForStudent,
  authorizeFileDownload,
  authorizeBundleDownload,
  streamBySignedToken,
};
