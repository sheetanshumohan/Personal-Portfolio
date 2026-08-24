import { Router } from 'express';
import { getAchievements } from '../controllers/achievementController.js';

const router = Router();

// Public: Get achievements
router.get('/', getAchievements);

export default router;
