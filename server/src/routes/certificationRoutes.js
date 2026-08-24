import { Router } from 'express';
import { getCertifications } from '../controllers/certificationController.js';

const router = Router();

// Public: Get certifications
router.get('/', getCertifications);

export default router;
