import { Experience } from '../models/Experience.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getExperience = asyncHandler(async (req, res) => {
  const experience = await Experience.find({ published: true }).sort({ displayOrder: 1, startDate: -1 });
  return ApiResponse.success(res, experience, 'Experience records retrieved');
});

export const getAdminExperience = asyncHandler(async (req, res) => {
  const experience = await Experience.find().sort({ displayOrder: 1 });
  return ApiResponse.success(res, experience, 'Admin experience list retrieved');
});

export const createExperience = asyncHandler(async (req, res) => {
  const { organization, role, ...rest } = req.body;
  if (!organization || !role) {
    throw ApiError.badRequest('Organization and role are required');
  }
  const item = await Experience.create({ organization, role, ...rest });
  return ApiResponse.created(res, item, 'Experience record created successfully');
});

export const updateExperience = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Experience.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!item) throw ApiError.notFound('Experience record not found');
  return ApiResponse.success(res, item, 'Experience record updated successfully');
});

export const deleteExperience = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Experience.findByIdAndDelete(id);
  if (!item) throw ApiError.notFound('Experience record not found');
  return ApiResponse.success(res, null, 'Experience record deleted successfully');
});
