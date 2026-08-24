import { Education } from '../models/Education.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getEducation = asyncHandler(async (req, res) => {
  const education = await Education.find().sort({ displayOrder: 1, startDate: -1 });
  return ApiResponse.success(res, education, 'Education credentials retrieved');
});

export const getAdminEducation = asyncHandler(async (req, res) => {
  const education = await Education.find().sort({ displayOrder: 1 });
  return ApiResponse.success(res, education, 'Admin education list retrieved');
});

export const createEducation = asyncHandler(async (req, res) => {
  const { institution, degree, field, ...rest } = req.body;
  if (!institution || !degree || !field) {
    throw ApiError.badRequest('Institution, degree, and field of study are required');
  }
  const item = await Education.create({ institution, degree, field, ...rest });
  return ApiResponse.created(res, item, 'Education record created successfully');
});

export const updateEducation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Education.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!item) throw ApiError.notFound('Education record not found');
  return ApiResponse.success(res, item, 'Education record updated successfully');
});

export const deleteEducation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Education.findByIdAndDelete(id);
  if (!item) throw ApiError.notFound('Education record not found');
  return ApiResponse.success(res, null, 'Education record deleted successfully');
});
