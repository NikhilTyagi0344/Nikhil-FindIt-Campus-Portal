import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { UPLOAD_LIMITS } from '../config/constants.js';
import { AppError } from './errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_ROOT = path.resolve(__dirname, '../uploads');

/**
 * Ensures target upload directories exist before Multer writes files to disk.
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Creates a scoped Multer diskStorage configuration for either item photographs
 * or private ownership proof attachments.
 */
function createDiskStorage(subFolder) {
  const destinationDir = path.join(UPLOADS_ROOT, subFolder);
  ensureDir(destinationDir);

  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureDir(destinationDir);
      cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeExt = UPLOAD_LIMITS.allowedExtensions.includes(ext) ? ext : '.jpg';
      const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      cb(null, `${subFolder}-${uniqueSuffix}${safeExt}`);
    },
  });
}

/**
 * Validates both MIME type and filename extension to reject non-image payloads
 * or disguised executables before they touch local disk storage.
 */
function imageFileFilter(_req, file, cb) {
  const mime = (file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (
    UPLOAD_LIMITS.allowedMimeTypes.includes(mime) &&
    UPLOAD_LIMITS.allowedExtensions.includes(ext)
  ) {
    return cb(null, true);
  }

  return cb(
    new AppError('Only JPG, JPEG, PNG, and WEBP image files are permitted.', 400),
    false
  );
}

export const uploadItemImages = multer({
  storage: createDiskStorage('items'),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.maxFileSizeBytes,
    files: UPLOAD_LIMITS.maxItemImages,
  },
});

export const uploadClaimProofImage = multer({
  storage: createDiskStorage('claims'),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.maxFileSizeBytes,
    files: 1,
  },
});

export const uploadAvatarImage = multer({
  storage: createDiskStorage('avatars'),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB cap for profile avatars
    files: 1,
  },
});

/**
 * Batch cleanup wrapper removing an array of uploaded local files safely.
 */
export function deleteUploadedFiles(paths = []) {
  for (const p of paths) {
    deleteUploadedFile(p);
  }
}

/**
 * Safely deletes a locally stored upload referenced by its public `/uploads/...` path.
 * Resolves paths strictly inside UPLOADS_ROOT to prevent path-traversal deletion.
 */
export function deleteUploadedFile(publicUrlPath) {
  if (!publicUrlPath || typeof publicUrlPath !== 'string') return;
  if (!publicUrlPath.startsWith('/uploads/')) return;
  // Never delete shared demo assets seeded for sample records.
  if (publicUrlPath.startsWith('/uploads/demo/')) return;

  const relativePath = publicUrlPath.replace(/^\/uploads\//, '');
  const resolved = path.resolve(UPLOADS_ROOT, relativePath);

  if (resolved.startsWith(UPLOADS_ROOT) && fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}
