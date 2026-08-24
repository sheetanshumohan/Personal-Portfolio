import { Router } from 'express';
import { submitMessage } from '../controllers/messageController.js';
import {
  contactLimiter,
  validateContactSubmission,
} from '../middlewares/contactValidator.js';

const router = Router();

// Public submission with rate limiting and strict schema validation
router.post('/', contactLimiter, validateContactSubmission, submitMessage);

export default router;
