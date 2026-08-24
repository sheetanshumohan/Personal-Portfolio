import { Certification } from '../models/Certification.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCertifications = asyncHandler(async (req, res) => {
  const certifications = await Certification.find().sort({ displayOrder: 1, issueDate: -1 });
  return ApiResponse.success(res, certifications, 'Certifications retrieved');
});

export const getAdminCertifications = asyncHandler(async (req, res) => {
  const certifications = await Certification.find().sort({ displayOrder: 1 });
  return ApiResponse.success(res, certifications, 'Admin certification list retrieved');
});

export const createCertification = asyncHandler(async (req, res) => {
  const { title, organization, ...rest } = req.body;
  if (!title || !organization) {
    throw ApiError.badRequest('Title and issuing organization are required');
  }
  const item = await Certification.create({ title, organization, ...rest });
  return ApiResponse.created(res, item, 'Certification record created successfully');
});

export const updateCertification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Certification.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!item) throw ApiError.notFound('Certification not found');
  return ApiResponse.success(res, item, 'Certification updated successfully');
});

export const deleteCertification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const item = await Certification.findByIdAndDelete(id);
  if (!item) throw ApiError.notFound('Certification not found');
  return ApiResponse.success(res, null, 'Certification deleted successfully');
});
