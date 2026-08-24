import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { config } from '../config/env.js';

// Helper to generate secure JWT
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

// Helper for cookie options
export const getCookieOptions = () => ({
  httpOnly: true,
  secure: config.nodeEnv === 'production',
  sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  path: '/',
});

/**
 * @desc    Authenticate administrator and return session
 * @route   POST /api/auth/login
 * @access  Public (Rate-limited)
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Search user with password field explicitly selected
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  // Generic invalid response prevents user enumeration
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password credentials');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Your administrator account has been disabled.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password credentials');
  }

  // Record login timestamp
  user.lastLogin = new Date();
  await user.save();

  // Generate token & set HTTP-only cookie
  const token = generateToken(user._id, user.role);
  res.cookie(config.cookieName, token, getCookieOptions());

  return ApiResponse.success(
    res,
    {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
      token, // Also provided in JSON for clients that support headers
    },
    'Administrator authenticated successfully'
  );
});

/**
 * @desc    Clear administrator session and cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
    path: '/',
  });

  return ApiResponse.success(res, null, 'Logged out successfully');
});

/**
 * @desc    Get current authenticated administrator profile
 * @route   GET /api/auth/me
 * @access  Private (Admin)
 */
export const getMe = asyncHandler(async (req, res) => {
  return ApiResponse.success(
    res,
    {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive,
      lastLogin: req.user.lastLogin,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    },
    'Current authenticated session retrieved'
  );
});
