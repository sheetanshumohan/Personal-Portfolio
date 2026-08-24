import { Router } from 'express';
import { getExperience } from '../controllers/experienceController.js';

const router = Router();

// Public: Get published experience records
router.get('/', getExperience);

export default router;
