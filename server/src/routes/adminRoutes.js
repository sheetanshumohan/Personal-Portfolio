import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

// Controllers
import { updateProfile, removeResume } from '../controllers/profileController.js';
import {
  getAdminProjects,
  createProject,
  getProjectById,
  updateProject,
  updateProjectImages,
  deleteProject,
} from '../controllers/projectController.js';
import {
  getAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skillController.js';
import {
  getAdminEducation,
  createEducation,
  updateEducation,
  deleteEducation,
} from '../controllers/educationController.js';
import {
  getAdminExperience,
  createExperience,
  updateExperience,
  deleteExperience,
} from '../controllers/experienceController.js';
import {
  getAdminCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
} from '../controllers/certificationController.js';
import {
  getAdminAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
} from '../controllers/achievementController.js';
import {
  getAdminCodingProfiles,
  createCodingProfile,
  updateCodingProfile,
  deleteCodingProfile,
  syncAllProfilesController,
  syncSingleProfileController,
} from '../controllers/competitiveController.js';
import {
  getMessages,
  getMessageById,
  updateMessageStatus,
  replyToMessage,
  deleteMessage,
} from '../controllers/messageController.js';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { getAnalyticsSummary } from '../controllers/analyticsController.js';
import uploadRoutes from './uploadRoutes.js';

const router = Router();

// Protect ALL routes on this router with authentication & admin role guard
router.use(requireAuth, requireAdmin);

// Cloudinary Upload & Media Management Routes
router.use('/upload', uploadRoutes);

// Analytics Telemetry
router.get('/analytics/summary', getAnalyticsSummary);

// Profile & Resume
router.put('/profile', updateProfile);
router.delete('/profile/resume', removeResume);

// Projects CRUD & Image Management
router.get('/projects', getAdminProjects);
router.post('/projects', createProject);
router.get('/projects/:id', getProjectById);
router.patch('/projects/:id', updateProject);
router.put('/projects/:id', updateProject);
router.patch('/projects/:id/images', updateProjectImages);
router.delete('/projects/:id', deleteProject);

// Skills CRUD
router.get('/skills', getAdminSkills);
router.post('/skills', createSkill);
router.patch('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// Education CRUD
router.get('/education', getAdminEducation);
router.post('/education', createEducation);
router.patch('/education/:id', updateEducation);
router.delete('/education/:id', deleteEducation);

// Experience CRUD
router.get('/experience', getAdminExperience);
router.post('/experience', createExperience);
router.patch('/experience/:id', updateExperience);
router.delete('/experience/:id', deleteExperience);

// Certifications CRUD
router.get('/certifications', getAdminCertifications);
router.post('/certifications', createCertification);
router.patch('/certifications/:id', updateCertification);
router.delete('/certifications/:id', deleteCertification);

// Achievements CRUD
router.get('/achievements', getAdminAchievements);
router.post('/achievements', createAchievement);
router.patch('/achievements/:id', updateAchievement);
router.delete('/achievements/:id', deleteAchievement);

// Competitive Programming Profiles CRUD & Live External API Sync
router.get('/coding-profiles', getAdminCodingProfiles);
router.post('/coding-profiles', createCodingProfile);
router.post('/coding-profiles/sync', syncAllProfilesController);
router.post('/coding-profiles/:id/sync', syncSingleProfileController);
router.patch('/coding-profiles/:id', updateCodingProfile);
router.put('/coding-profiles/:id', updateCodingProfile);
router.delete('/coding-profiles/:id', deleteCodingProfile);

// Contact Messages & Reply Flow
router.get('/messages', getMessages);
router.get('/messages/:id', getMessageById);
router.patch('/messages/:id', updateMessageStatus);
router.post('/messages/:id/reply', replyToMessage);
router.delete('/messages/:id', deleteMessage);

// Site Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
