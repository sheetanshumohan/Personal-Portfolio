import api from './api.js';

export const portfolioService = {
  getProfile: () => api.get('/profile'),
  getProjects: (params = {}) => api.get('/projects', { params }),
  getProjectBySlug: (slug) => api.get(`/projects/${slug}`),
  getSkills: (params = {}) => api.get('/skills', { params }),
  getEducation: () => api.get('/education'),
  getExperience: () => api.get('/experience'),
  getCertifications: () => api.get('/certifications'),
  getAchievements: () => api.get('/achievements'),
  getCodingProfiles: () => api.get('/coding-profiles'),
  getSettings: () => api.get('/settings'),
  submitMessage: (data) => api.post('/messages', data),
};
