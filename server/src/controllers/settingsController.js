import { SiteSettings } from '../models/SiteSettings.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.findOne();
  if (!settings) {
    throw ApiError.notFound('Site settings not found');
  }
  return ApiResponse.success(res, settings, 'Site settings retrieved');
});

export const updateSettings = asyncHandler(async (req, res) => {
  const updated = await SiteSettings.findOneAndUpdate({}, req.body, {
    new: true,
    runValidators: true,
  });
  return ApiResponse.success(res, updated, 'Site settings updated successfully');
});
