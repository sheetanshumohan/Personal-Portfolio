import { Router } from 'express';
import { getSkills } from '../controllers/skillController.js';

const router = Router();

// Public: Get all skills or grouped by category
router.get('/', getSkills);

export default router;
