import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Public: Get site settings
router.get('/', getSettings);

// Admin: Update site settings
router.put('/', requireAuth, requireAdmin, updateSettings);

export default router;
