import api from './api.js';

export const adminService = {
  // Profile
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/admin/profile', data),
  removeResume: () => api.delete('/admin/profile/resume'),

  // Projects
  getProjects: () => api.get('/admin/projects'),
  getProjectById: (id) => api.get(`/admin/projects/${id}`),
  createProject: (data) => api.post('/admin/projects', data),
  updateProject: (id, data) => api.patch(`/admin/projects/${id}`, data),
  updateProjectImages: (id, data) => api.patch(`/admin/projects/${id}/images`, data),
  deleteProject: (id) => api.delete(`/admin/projects/${id}`),

  // Skills
  getSkills: () => api.get('/admin/skills'),
  createSkill: (data) => api.post('/admin/skills', data),
  updateSkill: (id, data) => api.patch(`/admin/skills/${id}`, data),
  deleteSkill: (id) => api.delete(`/admin/skills/${id}`),

  // Education
  getEducation: () => api.get('/admin/education'),
  createEducation: (data) => api.post('/admin/education', data),
  updateEducation: (id, data) => api.patch(`/admin/education/${id}`, data),
  deleteEducation: (id) => api.delete(`/admin/education/${id}`),

  // Experience
  getExperience: () => api.get('/admin/experience'),
  createExperience: (data) => api.post('/admin/experience', data),
  updateExperience: (id, data) => api.patch(`/admin/experience/${id}`, data),
  deleteExperience: (id) => api.delete(`/admin/experience/${id}`),

  // Certifications
  getCertifications: () => api.get('/admin/certifications'),
  createCertification: (data) => api.post('/admin/certifications', data),
  updateCertification: (id, data) => api.patch(`/admin/certifications/${id}`, data),
  deleteCertification: (id) => api.delete(`/admin/certifications/${id}`),

  // Achievements
  getAchievements: () => api.get('/admin/achievements'),
  createAchievement: (data) => api.post('/admin/achievements', data),
  updateAchievement: (id, data) => api.patch(`/admin/achievements/${id}`, data),
  deleteAchievement: (id) => api.delete(`/admin/achievements/${id}`),

  // Competitive Programming Profiles & Live Sync
  getCodingProfiles: () => api.get('/admin/coding-profiles'),
  createCodingProfile: (data) => api.post('/admin/coding-profiles', data),
  updateCodingProfile: (id, data) => api.patch(`/admin/coding-profiles/${id}`, data),
  deleteCodingProfile: (id) => api.delete(`/admin/coding-profiles/${id}`),
  syncCodingProfiles: () => api.post('/admin/coding-profiles/sync'),
  syncSingleCodingProfile: (id) => api.post(`/admin/coding-profiles/${id}/sync`),

  // Messages
  getMessages: (params = {}) => api.get('/admin/messages', { params }),
  getMessageById: (id) => api.get(`/admin/messages/${id}`),
  updateMessageStatus: (id, status) => api.patch(`/admin/messages/${id}`, { status }),
  replyToMessage: (id, data) => api.post(`/admin/messages/${id}/reply`, data),
  deleteMessage: (id) => api.delete(`/admin/messages/${id}`),

  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
};
