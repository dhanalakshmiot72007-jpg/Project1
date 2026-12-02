import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const uploadDir = path.resolve(__dirname, '..', 'uploads');

// Ensure uploads folder exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Disk Storage Engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `jea-jewellery-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /^\.(jpeg|jpg|png|webp|gif|svg)$/i;
  const allowedMimes = /^image\/(jpeg|jpg|pjpeg|png|webp|gif|svg\+xml)$/i;

  const extValid = allowedExtensions.test(path.extname(file.originalname || '').toLowerCase());
  const mimeValid = allowedMimes.test((file.mimetype || '').toLowerCase());

  if (extValid && mimeValid) {
    cb(null, true);
  } else {
    const error = new Error('Only image files (jpeg, jpg, png, webp, gif, svg) are permitted.');
    error.statusCode = 400;
    error.code = 'INVALID_FILE_TYPE';
    cb(error, false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter
});

/**
 * Safely deletes a file inside backend/uploads if it exists.
 */
const unlinkInsideUploads = async (targetPath) => {
  if (!targetPath) return false;
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(uploadDir + path.sep)) return false;
  if (path.basename(resolved) === '.gitkeep') return false;

  try {
    await fs.promises.unlink(resolved);
    return true;
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(`Warning: Failed to remove uploaded file '${resolved}': ${err.message}`);
    }
    return false;
  }
};

/**
 * Removes a temporary Multer-uploaded file (e.g., when validation or save fails).
 */
export const removeMulterFile = async (file) => {
  if (!file?.path) return false;
  return unlinkInsideUploads(file.path);
};

/**
 * Removes a locally stored upload referenced by its public URL (/uploads/<filename>).
 */
export const removeUploadByUrl = async (urlPath) => {
  if (typeof urlPath !== 'string' || !urlPath.startsWith('/uploads/')) {
    return false;
  }
  const relative = urlPath.replace(/^\/uploads\/+/, '');
  if (!relative) return false;
  return unlinkInsideUploads(path.resolve(uploadDir, relative));
};

