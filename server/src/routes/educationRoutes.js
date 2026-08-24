import { Router } from 'express';
import { getEducation } from '../controllers/educationController.js';

const router = Router();

// Public: Get education records
router.get('/', getEducation);

export default router;
