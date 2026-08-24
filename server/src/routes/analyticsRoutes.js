import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { recordEvent } from '../controllers/analyticsController.js';

const router = Router();

// Public analytics rate limiter: 60 events per minute per IP to prevent spamming
const analyticsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { success: false, message: 'Analytics rate limit exceeded' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/event', analyticsLimiter, recordEvent);

export default router;
