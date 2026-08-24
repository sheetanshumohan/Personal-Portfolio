import { Router } from 'express';
import {
  uploadImage,
  uploadMultipleImages,
  uploadResume,
  deleteMediaAsset,
} from '../controllers/uploadController.js';
import {
  uploadSingleImage,
  uploadMultipleImages as uploadMultipleImagesMiddleware,
  uploadResumeDocument,
} from '../middlewares/uploadMiddleware.js';

const router = Router();

// Single image upload (folder parameter supported)
router.post('/image', uploadSingleImage, uploadImage);

// Multiple project images upload
router.post('/images', uploadMultipleImagesMiddleware, uploadMultipleImages);

// PDF Resume upload
router.post('/resume', uploadResumeDocument, uploadResume);

// Delete asset from storage
router.delete('/', deleteMediaAsset);

export default router;
