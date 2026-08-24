import { Router } from 'express';
import { 
  getProfile, 
  updateProfile, 
  viewResumePdf,
  downloadResumePdf 
} from '../controllers/profileController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Public: View profile
router.get('/', getProfile);

// Public: Stream inline resume PDF
router.get('/resume/view', viewResumePdf);

// Public: Download resume PDF
router.get('/resume/download', downloadResumePdf);

// Admin: Update profile
router.put('/', requireAuth, requireAdmin, updateProfile);

export default router;
