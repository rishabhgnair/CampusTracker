import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import env from './env.js';
import ApiError from '../utils/ApiError.js';

if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
  '.txt',
  '.md',
  '.csv',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.zip',
]);

const ALLOWED_MIME_PREFIXES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument',
  'application/vnd.ms-',
  'text/',
  'image/',
  'application/zip',
  'application/x-zip-compressed',
];

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    if (!fs.existsSync(env.uploadDir)) {
      fs.mkdirSync(env.uploadDir, { recursive: true });
    }
    cb(null, env.uploadDir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`;
    cb(null, uniqueName);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mimeAllowed = ALLOWED_MIME_PREFIXES.some((prefix) =>
    (file.mimetype || '').startsWith(prefix)
  );
  if (!ALLOWED_EXTENSIONS.has(ext) || !mimeAllowed) {
    return cb(
      ApiError.badRequest(
        'Unsupported file type. Allowed: PDF, Word, PowerPoint, Excel, TXT, MD, CSV, images, and ZIP.'
      )
    );
  }
  return cb(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxFileSizeBytes,
    files: 5,
  },
});

export function resolveSafeUploadPath(storedFilename) {
  const safeBase = path.basename(storedFilename || '');
  const resolved = path.resolve(env.uploadDir, safeBase);
  if (!resolved.startsWith(path.resolve(env.uploadDir) + path.sep)) {
    throw ApiError.badRequest('Invalid file path.');
  }
  return resolved;
}

export function deleteStoredFile(storedFilename) {
  if (!storedFilename) return;
  try {
    const fullPath = resolveSafeUploadPath(storedFilename);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Ignore cleanup errors for missing files
  }
}
