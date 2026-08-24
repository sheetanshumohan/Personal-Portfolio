import { Achievement } from '../models/Achievement.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAchievements = asyncHandler(async (req, res) => {
  const achievements = await Achievement.find().sort({ displayOrder: 1, date: -1 });
  return ApiResponse.success(res, achievements, 'Achievements retrieved');
});

export const getAdminAchievements = asyncHandler(async (req, res) => {
  const achievements = await Achievement.find().sort({ displayOrder: 1 });
  return ApiResponse.success(res, achievements, 'Admin achievement list retrieved');
});

export const createAchievement = asyncHandler(async (req, res) => {
  const { title, organization, ...rest } = req.body;
  if (!title || !organization) {
    throw ApiError.badRequest('Title and organization are required');
  }
  const item = await Achievement.create({ title, organization, ...rest });
  return ApiResponse.created(res, item, 'Achievement record created successfully');
});

export const updateAchievement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Achievement.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!item) throw ApiError.notFound('Achievement not found');
  return ApiResponse.success(res, item, 'Achievement updated successfully');
});

export const deleteAchievement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Achievement.findByIdAndDelete(id);
  if (!item) throw ApiError.notFound('Achievement not found');
  return ApiResponse.success(res, null, 'Achievement deleted successfully');
});
