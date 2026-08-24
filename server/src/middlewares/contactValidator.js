import rateLimit from 'express-rate-limit';
import { ApiError } from '../utils/apiError.js';

// Rate Limiter: Max 5 submissions per 15 minutes per IP in production (100 in dev)
export const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 5 : 100,
  message: {
    success: false,
    message: 'Too many messages sent from this IP address. Please try again in 15 minutes or email directly.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * Strict Input Validator and Sanitizer for Contact Form
 */
export const validateContactSubmission = (req, res, next) => {
  const { name, email, subject, message, hp_website } = req.body;

  // Honeypot spam check (if bots fill the hidden field)
  if (hp_website) {
    return res.status(200).json({
      success: true,
      message: 'Message received successfully',
    });
  }

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw ApiError.badRequest('Name is required and must be at least 2 characters long');
  }

  if (name.trim().length > 100) {
    throw ApiError.badRequest('Name cannot exceed 100 characters');
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    throw ApiError.badRequest('A valid email address is required');
  }

  if (!subject || typeof subject !== 'string' || subject.trim().length < 3) {
    throw ApiError.badRequest('Subject is required and must be at least 3 characters long');
  }

  if (subject.trim().length > 200) {
    throw ApiError.badRequest('Subject cannot exceed 200 characters');
  }

  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    throw ApiError.badRequest('Message body is required and must be at least 10 characters long');
  }

  if (message.trim().length > 3000) {
    throw ApiError.badRequest('Message body cannot exceed 3000 characters');
  }

  // Sanitize trimmed values
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.subject = subject.trim();
  req.body.message = message.trim();

  next();
};
