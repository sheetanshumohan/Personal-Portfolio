import {
  uploadBuffer,
  deleteAsset,
  ALLOWED_FOLDERS,
} from '../services/cloudinaryService.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Profile } from '../models/Profile.js';
import { SiteSettings } from '../models/SiteSettings.js';

/**
 * @desc    Upload a single image to Cloudinary
 * @route   POST /api/admin/upload/image
 * @access  Admin
 */
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No image file provided for upload');
  }

  const requestedFolder = req.body.folder || ALLOWED_FOLDERS.PROJECTS;
  const validFolders = Object.values(ALLOWED_FOLDERS);

  if (!validFolders.includes(requestedFolder)) {
    throw ApiError.badRequest(
      `Invalid upload destination. Allowed folders: ${validFolders.join(', ')}`
    );
  }

  const result = await uploadBuffer({
    buffer: req.file.buffer,
    folder: requestedFolder,
    resourceType: 'image',
    fileName: req.file.originalname,
  });

  return ApiResponse.created(res, result, 'Image uploaded successfully');
});

/**
 * @desc    Upload multiple images to Cloudinary (up to 10)
 * @route   POST /api/admin/upload/images
 * @access  Admin
 */
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest('No image files provided for upload');
  }

  const requestedFolder = req.body.folder || ALLOWED_FOLDERS.PROJECTS;
  const validFolders = Object.values(ALLOWED_FOLDERS);

  if (!validFolders.includes(requestedFolder)) {
    throw ApiError.badRequest(
      `Invalid upload destination. Allowed folders: ${validFolders.join(', ')}`
    );
  }

  const uploadPromises = req.files.map((file) =>
    uploadBuffer({
      buffer: file.buffer,
      folder: requestedFolder,
      resourceType: 'image',
      fileName: file.originalname,
    })
  );

  const results = await Promise.all(uploadPromises);

  return ApiResponse.created(
    res,
    results,
    `${results.length} images uploaded successfully`
  );
});

/**
 * @desc    Upload resume PDF and sync with profile & site settings
 * @route   POST /api/admin/upload/resume
 * @access  Admin
 */
export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No PDF resume document provided for upload');
  }

  // 1. Check existing profile to clean up previous Cloudinary asset if replacing
  const currentProfile = await Profile.findOne();
  if (
    currentProfile?.resumePublicId &&
    currentProfile.resumePublicId !== 'local_resume' &&
    !currentProfile.resumePublicId.startsWith('portfolio/resume/mock')
  ) {
    await deleteAsset(currentProfile.resumePublicId, 'raw').catch(() => {});
  }

  // 2. Save locally to server disk for 100% reliable local/streaming delivery
  const fs = await import('fs');
  const path = await import('path');
  const uploadsDir = path.join(process.cwd(), 'uploads', 'resume');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const localFileName = 'Kush_Agarwal_Resume.pdf';
  const localPath = path.join(uploadsDir, localFileName);
  fs.writeFileSync(localPath, req.file.buffer);

  const localUrl = `/uploads/resume/${localFileName}`;

  // 3. Cloudinary upload for persistent production storage
  let cloudResult = null;
  try {
    cloudResult = await uploadBuffer({
      buffer: req.file.buffer,
      folder: ALLOWED_FOLDERS.RESUME,
      resourceType: 'raw',
      fileName: req.file.originalname || localFileName,
    });
  } catch (cloudErr) {
    console.warn('[Cloudinary Warning] Cloud upload error:', cloudErr.message);
  }

  // If Cloudinary returned a live URL, use it; otherwise fallback to localUrl
  const resumeUrl =
    cloudResult?.url && !cloudResult.url.includes('demo-portfolio')
      ? cloudResult.url
      : localUrl;
  const resumePublicId = cloudResult?.publicId || 'local_resume';

  // Automatically sync profile and site settings with new resume URL
  if (req.body.syncWithProfile === 'true' || req.body.syncWithProfile === true) {
    await Profile.findOneAndUpdate(
      {},
      { resumeUrl, resumePublicId }
    );
    await SiteSettings.findOneAndUpdate({}, { resumeUrl });
  }

  return ApiResponse.created(
    res,
    { url: resumeUrl, publicId: resumePublicId },
    'Resume uploaded and synchronized successfully'
  );
});

/**
 * @desc    Delete asset from Cloudinary by publicId
 * @route   DELETE /api/admin/upload
 * @access  Admin
 */
export const deleteMediaAsset = asyncHandler(async (req, res) => {
  const { publicId, resourceType = 'image' } = req.body;

  if (!publicId) {
    throw ApiError.badRequest('publicId is required to delete an asset');
  }

  const result = await deleteAsset(publicId, resourceType);

  return ApiResponse.success(res, result, 'Asset deleted successfully from cloud storage');
});
