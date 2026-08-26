import { Profile } from '../models/Profile.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteAsset } from '../services/cloudinaryService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne();
  if (!profile) {
    throw ApiError.notFound('Profile record not found');
  }
  return ApiResponse.success(res, profile, 'Profile retrieved successfully');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const currentProfile = await Profile.findOne();

  // If replacing profile image and old publicId exists, clean up the old asset
  if (
    req.body.profileImage &&
    req.body.profileImagePublicId &&
    currentProfile?.profileImagePublicId &&
    currentProfile.profileImagePublicId !== req.body.profileImagePublicId
  ) {
    await deleteAsset(currentProfile.profileImagePublicId, 'image').catch(() => {});
  }

  // If replacing resume and old publicId exists, clean up the old asset
  if (
    req.body.resumeUrl &&
    req.body.resumePublicId &&
    currentProfile?.resumePublicId &&
    currentProfile.resumePublicId !== req.body.resumePublicId
  ) {
    await deleteAsset(currentProfile.resumePublicId, 'raw').catch(() => {});
  }

  const normalizeUrl = (url) => {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (/^(?:https?:\/\/|mailto:|tel:|\/\/)/i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  if (req.body.socialLinks && typeof req.body.socialLinks === 'object') {
    for (const key of Object.keys(req.body.socialLinks)) {
      req.body.socialLinks[key] = normalizeUrl(req.body.socialLinks[key]);
    }
  }

  const updated = await Profile.findOneAndUpdate(
    {},
    { $set: req.body },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return ApiResponse.success(res, updated, 'Profile updated successfully');
});

export const removeResume = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne();
  if (profile?.resumePublicId) {
    await deleteAsset(profile.resumePublicId, 'raw').catch(() => {});
  }

  const updated = await Profile.findOneAndUpdate(
    {},
    { resumeUrl: '', resumePublicId: '' },
    { new: true }
  );
  await SiteSettings.findOneAndUpdate({}, { resumeUrl: '' });

  return ApiResponse.success(res, updated, 'Resume removed successfully');
});

/**
 * @desc    Stream resume PDF with explicit inline content-type for perfect in-browser viewing
 * @route   GET /api/profile/resume/view
 * @access  Public
 */
export const viewResumePdf = asyncHandler(async (req, res) => {
  const fs = await import('fs');
  const path = await import('path');
  const localPath = path.join(process.cwd(), 'uploads', 'resume', 'Kush_Agarwal_Resume.pdf');

  if (fs.existsSync(localPath)) {
    const stat = fs.statSync(localPath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="Kush_Agarwal_Resume.pdf"');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return fs.createReadStream(localPath).pipe(res);
  }

  const profile = await Profile.findOne();
  if (!profile || !profile.resumeUrl) {
    throw ApiError.notFound('Resume PDF has not been uploaded yet');
  }

  // Handle remote URL (e.g. Cloudinary)
  if (profile.resumeUrl.startsWith('http://') || profile.resumeUrl.startsWith('https://')) {
    try {
      const response = await fetch(profile.resumeUrl);
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename="Kush_Agarwal_Resume.pdf"');
        res.setHeader('Content-Length', buffer.length);
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        return res.send(buffer);
      }
    } catch (err) {
      console.warn('[Resume Stream Warning] Remote fetch failed:', err.message);
    }
    return res.redirect(profile.resumeUrl);
  }

  // Handle relative path fallback
  const cleanRelative = profile.resumeUrl.replace(/^\/+/, '');
  const altLocalPath = path.join(process.cwd(), cleanRelative);
  if (fs.existsSync(altLocalPath)) {
    const stat = fs.statSync(altLocalPath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="Kush_Agarwal_Resume.pdf"');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return fs.createReadStream(altLocalPath).pipe(res);
  }

  throw ApiError.notFound('Resume document file could not be located on server');
});

/**
 * @desc    Download resume PDF as attachment
 * @route   GET /api/profile/resume/download
 * @access  Public
 */
export const downloadResumePdf = asyncHandler(async (req, res) => {
  const fs = await import('fs');
  const path = await import('path');
  const localPath = path.join(process.cwd(), 'uploads', 'resume', 'Kush_Agarwal_Resume.pdf');

  if (fs.existsSync(localPath)) {
    const stat = fs.statSync(localPath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Kush_Agarwal_Resume.pdf"');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return fs.createReadStream(localPath).pipe(res);
  }

  const profile = await Profile.findOne();
  if (!profile || !profile.resumeUrl) {
    throw ApiError.notFound('Resume PDF has not been uploaded yet');
  }

  // Handle remote URL (e.g. Cloudinary)
  if (profile.resumeUrl.startsWith('http://') || profile.resumeUrl.startsWith('https://')) {
    try {
      const response = await fetch(profile.resumeUrl);
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="Kush_Agarwal_Resume.pdf"');
        res.setHeader('Content-Length', buffer.length);
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        return res.send(buffer);
      }
    } catch (err) {
      console.warn('[Resume Download Warning] Remote fetch failed:', err.message);
    }
    return res.redirect(profile.resumeUrl);
  }

  // Handle relative path fallback
  const cleanRelative = profile.resumeUrl.replace(/^\/+/, '');
  const altLocalPath = path.join(process.cwd(), cleanRelative);
  if (fs.existsSync(altLocalPath)) {
    const stat = fs.statSync(altLocalPath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Kush_Agarwal_Resume.pdf"');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return fs.createReadStream(altLocalPath).pipe(res);
  }

  throw ApiError.notFound('Resume document file could not be located on server');
});
