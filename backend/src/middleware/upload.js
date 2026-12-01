const multer = require('multer');
const path = require('path');
const AppError = require('../utils/AppError');

const ALLOWED_PROJECT_FILE_MIMES = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
  'application/pdf',
  'application/sql',
  'text/plain',
  'text/markdown',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

const ALLOWED_SUPPORT_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'text/plain',
  'application/zip',
  'application/x-zip-compressed',
]);

function createUploader({ allowedMimes, maxSizeMB = 50 }) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimes.has(file.mimetype)) {
        // Allow .sql or .md files often tagged as application/octet-stream or text/plain
        if ((ext === '.sql' || ext === '.md' || ext === '.zip' || ext === '.pptx' || ext === '.pdf') && allowedMimes === ALLOWED_PROJECT_FILE_MIMES) {
          return cb(null, true);
        }
        return cb(new AppError(`Unsupported file type: ${file.mimetype}`, 400, 'INVALID_FILE_TYPE'));
      }
      return cb(null, true);
    },
  });
}

const projectFileUpload = createUploader({ allowedMimes: ALLOWED_PROJECT_FILE_MIMES, maxSizeMB: 100 });
const imageUpload = createUploader({ allowedMimes: ALLOWED_IMAGE_MIMES, maxSizeMB: 10 });
const supportUpload = createUploader({ allowedMimes: ALLOWED_SUPPORT_MIMES, maxSizeMB: 15 });

module.exports = { projectFileUpload, imageUpload, supportUpload };
