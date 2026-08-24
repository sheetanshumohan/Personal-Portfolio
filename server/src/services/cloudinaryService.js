import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

export const ALLOWED_FOLDERS = {
  PROFILE: 'portfolio/profile',
  PROJECTS: 'portfolio/projects',
  CERTIFICATIONS: 'portfolio/certifications',
  ACHIEVEMENTS: 'portfolio/achievements',
  RESUME: 'portfolio/resume',
  SITE: 'portfolio/site',
};

/**
 * Upload memory buffer to Cloudinary (or mock in dev)
 */
export const uploadBuffer = async ({
  buffer,
  folder = ALLOWED_FOLDERS.PROJECTS,
  resourceType = 'image',
  fileName,
  transformation = [],
}) => {
  // 1. Real Cloudinary Upload if configured
  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const uploadOptions = {
        folder,
        resource_type: resourceType,
        transformation,
        use_filename: true,
        unique_filename: true,
      };

      if (resourceType === 'raw' && fileName) {
        uploadOptions.public_id = `${folder}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      }

      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url || result.url,
            publicId: result.public_id,
            format: result.format,
            bytes: result.bytes,
            width: result.width,
            height: result.height,
            resourceType: result.resource_type,
            createdAt: result.created_at,
          });
        }
      );

      uploadStream.end(buffer);
    });
  }

  // 2. Dev Mock Engine (Zero external dependencies needed for testing)
  const mockId = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const ext = fileName ? fileName.split('.').pop() : resourceType === 'raw' ? 'pdf' : 'webp';
  
  return {
    url: `https://res.cloudinary.com/demo-portfolio/${resourceType}/upload/v1/${mockId}.${ext}`,
    publicId: mockId,
    format: ext,
    bytes: buffer ? buffer.length : 10240,
    width: resourceType === 'image' ? 1200 : undefined,
    height: resourceType === 'image' ? 800 : undefined,
    resourceType,
    createdAt: new Date().toISOString(),
  };
};

/**
 * Extracts raw publicId string from string, object { publicId, url }, or full Cloudinary URL
 */
export const extractPublicId = (input) => {
  if (!input) return null;
  if (typeof input === 'object' && input.publicId && typeof input.publicId === 'string') {
    return input.publicId;
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;
    // Match Cloudinary URL pattern: .../upload/(v12345/)?(folder/subfolder/file_name)(.ext)?
    const match = trimmed.match(/\/upload\/(?:v\d+\/)?([^\s?#]+?)(?:\.[a-zA-Z0-9]+)?(?:[?#].*)?$/);
    if (match && match[1]) {
      return match[1];
    }
    return trimmed;
  }
  return null;
};

/**
 * Delete asset(s) from Cloudinary by publicId, asset object, array of assets, or Cloudinary URL
 */
export const deleteAsset = async (target, resourceType = 'image') => {
  if (!target) return { result: 'not_found' };

  // Handle Array of targets recursively
  if (Array.isArray(target)) {
    const results = await Promise.all(
      target.map((item) => deleteAsset(item, resourceType))
    );
    return { result: 'ok', deletedCount: results.length, details: results };
  }

  const publicId = extractPublicId(target);
  if (!publicId) return { result: 'not_found' };

  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        invalidate: true,
      });
      return result;
    } catch (error) {
      console.warn(`[Cloudinary Warning] Failed to delete asset '${publicId}': ${error.message}`);
      return { result: 'error', error: error.message };
    }
  }

  // Dev mock delete
  return { result: 'ok', publicId };
};

/**
 * Replace asset: Uploads new file and cleans up old publicId
 */
export const replaceAsset = async (oldPublicId, newBufferOptions) => {
  const newAsset = await uploadBuffer(newBufferOptions);
  if (oldPublicId && oldPublicId !== newAsset.publicId) {
    await deleteAsset(oldPublicId, newBufferOptions.resourceType || 'image');
  }
  return newAsset;
};
