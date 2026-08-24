import api from './api.js';

export const mediaService = {
  /**
   * Upload single image (e.g. profile, certificate, achievement, project thumbnail)
   * @param {File} file
   * @param {string} folder - 'portfolio/profile' | 'portfolio/projects' | 'portfolio/certifications' | 'portfolio/achievements' | 'portfolio/site'
   */
  uploadImage: async (file, folder = 'portfolio/projects') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    return await api.post('/admin/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * Upload multiple project screenshots
   * @param {FileList|File[]} files
   * @param {string} folder
   */
  uploadMultipleImages: async (files, folder = 'portfolio/projects') => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('files', file);
    });
    formData.append('folder', folder);

    return await api.post('/admin/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * Upload resume PDF
   * @param {File} file
   * @param {boolean} syncWithProfile
   */
  uploadResume: async (file, syncWithProfile = true) => {
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('syncWithProfile', syncWithProfile);

    return await api.post('/admin/upload/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * Delete asset by publicId (supports string, object { publicId }, or array of assets)
   * @param {string|object|Array} publicId
   * @param {string} resourceType - 'image' | 'raw'
   */
  deleteAsset: async (publicId, resourceType = 'image') => {
    if (!publicId) return;

    let cleanId = publicId;
    if (Array.isArray(publicId)) {
      cleanId = publicId
        .map((item) => (typeof item === 'object' ? item.publicId : item))
        .filter(Boolean);
      if (cleanId.length === 0) return;
    } else if (typeof publicId === 'object' && publicId !== null) {
      cleanId = publicId.publicId || null;
      if (!cleanId) return;
    }

    return await api.delete('/admin/upload', {
      data: { publicId: cleanId, resourceType },
    });
  },

  /**
   * Remove resume from profile
   */
  removeResume: async () => {
    return await api.delete('/admin/profile/resume');
  },
};
