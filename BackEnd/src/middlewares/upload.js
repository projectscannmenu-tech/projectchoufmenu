import multer from 'multer';
import { AppError } from '../shared/errors/app-error.js';

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!allowedImageTypes.has(file.mimetype)) {
      return callback(new AppError('Only JPG, PNG, and WebP images are supported.', {
        statusCode: 400,
        code: 'INVALID_FILE_TYPE',
      }));
    }
    return callback(null, true);
  },
});

export const uploadImage = upload.single('image');

