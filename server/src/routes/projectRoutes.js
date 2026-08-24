import { Router } from 'express';
import { getProjects, getProjectBySlug } from '../controllers/projectController.js';

const router = Router();

// Public: Get all published projects with optional filters
router.get('/', getProjects);

// Public: Get single project by slug or ID
router.get('/:slug', getProjectBySlug);

export default router;
