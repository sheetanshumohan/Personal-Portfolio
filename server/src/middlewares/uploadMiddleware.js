import multer from 'multer';
import { ApiError } from '../utils/apiError.js';

// Memory Storage so buffers can be streamed straight to Cloudinary without disk residue
const storage = multer.memoryStorage();

// Allowed image MIME types
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
];

// Allowed document MIME types
const ALLOWED_DOCUMENT_TYPES = ['application/pdf'];

// Image Filter
const imageFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Invalid file type: '${file.mimetype}'. Only JPEG, PNG, WEBP, GIF, and SVG images are permitted.`
      ),
      false
    );
  }
};

// Document (Resume) Filter
const documentFilter = (req, file, cb) => {
  if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Invalid document format: '${file.mimetype}'. Only PDF files are allowed for resumes.`
      ),
      false
    );
  }
};

// General File Filter (Images + PDFs)
const generalFilter = (req, file, cb) => {
  if (
    ALLOWED_IMAGE_TYPES.includes(file.mimetype) ||
    ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)
  ) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Disallowed file type: '${file.mimetype}'. Executable and unsupported files are prohibited.`
      ),
      false
    );
  }
};

// Multer instances
export const uploadSingleImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
}).single('file');

export const uploadMultipleImages = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max per image
}).array('files', 10); // max 10 images at once

export const uploadResumeDocument = multer({
  storage,
  fileFilter: documentFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
}).single('resume');

export const uploadGeneral = multer({
  storage,
  fileFilter: generalFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});
