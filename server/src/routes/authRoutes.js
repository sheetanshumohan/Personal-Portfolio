import { Router } from 'express';
import { login, logout, getMe } from '../controllers/authController.js';
import { validateLoginInput } from '../validators/authValidator.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

// Login endpoint with rate limiting & schema validation
router.post('/login', authLimiter, validateLoginInput, login);

// Logout endpoint to clear session cookie
router.post('/logout', logout);

// Protected session inspection endpoint
router.get('/me', requireAuth, requireAdmin, getMe);

export default router;
