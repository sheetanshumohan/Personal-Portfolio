import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { config } from '../config/env.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  let token = null;

  // 1. Check HTTP-only cookie first (preferred for web security)
  if (req.cookies && req.cookies[config.cookieName]) {
    token = req.cookies[config.cookieName];
  }
  // 2. Fallback to Authorization Header for flexibility / API clients
  else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('Authentication required. No session token provided.');
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw ApiError.unauthorized('The user belonging to this session no longer exists.');
    }

    if (!user.isActive) {
      throw ApiError.forbidden('Administrator account is deactivated.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw ApiError.unauthorized('Invalid security token.');
    }
    if (error.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Security session expired. Please log in again.');
    }
    throw error;
  }
});

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(ApiError.forbidden('Access denied. Administrator privileges required.'));
  }
  next();
};
