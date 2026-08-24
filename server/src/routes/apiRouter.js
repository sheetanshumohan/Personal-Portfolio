import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import projectRoutes from './projectRoutes.js';
import skillRoutes from './skillRoutes.js';
import educationRoutes from './educationRoutes.js';
import experienceRoutes from './experienceRoutes.js';
import certificationRoutes from './certificationRoutes.js';
import achievementRoutes from './achievementRoutes.js';
import competitiveRoutes from './competitiveRoutes.js';
import messageRoutes from './messageRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

// Operational & Auth Routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);

// Public Content & Analytics Routes
router.use('/profile', profileRoutes);
router.use('/projects', projectRoutes);
router.use('/skills', skillRoutes);
router.use('/education', educationRoutes);
router.use('/experience', experienceRoutes);
router.use('/certifications', certificationRoutes);
router.use('/achievements', achievementRoutes);
router.use('/coding-profiles', competitiveRoutes);
router.use('/messages', messageRoutes);
router.use('/settings', settingsRoutes);
router.use('/analytics', analyticsRoutes);

// Protected Admin Management Routes
router.use('/admin', adminRoutes);

export default router;
