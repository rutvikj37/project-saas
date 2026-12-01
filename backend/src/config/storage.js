const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const env = require('../config/env');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function resolveSafeLocalPath(storageKey) {
  const baseDir = path.resolve(env.storage.localUploadDir);
  const fullPath = path.resolve(baseDir, storageKey);
  if (!fullPath.startsWith(baseDir + path.sep) && fullPath !== baseDir) {
    throw new Error('Invalid storage path traversal attempt');
  }
  return fullPath;
}

function saveLocalFile(bufferOrTempPath, subFolder, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const safeBase = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeBase}${ext}`;
  const storageKey = path.posix.join(subFolder, uniqueName);
  const targetPath = resolveSafeLocalPath(storageKey);
  ensureDir(path.dirname(targetPath));
  if (Buffer.isBuffer(bufferOrTempPath)) {
    fs.writeFileSync(targetPath, bufferOrTempPath);
  } else {
    fs.renameSync(bufferOrTempPath, targetPath);
  }
  return { storageKey, targetPath };
}

function createSignedDownloadToken(payload, ttlSeconds = 300) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const data = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', env.jwt.downloadSecret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifySignedDownloadToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', env.jwt.downloadSecret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  return parsed;
}

module.exports = {
  driver: env.storage.driver,
  isS3Configured: Boolean(env.storage.awsAccessKeyId && env.storage.awsSecretAccessKey && env.storage.awsS3Bucket),
  resolveSafeLocalPath,
  saveLocalFile,
  createSignedDownloadToken,
  verifySignedDownloadToken,
};
