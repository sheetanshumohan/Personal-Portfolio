import api from './api.js';

export const authService = {
  /**
   * Log in administrator
   * @param {Object} credentials - { email, password }
   */
  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },

  /**
   * Log out administrator and clear HTTP-only cookie
   */
  logout: async () => {
    return await api.post('/auth/logout');
  },

  /**
   * Get currently authenticated administrator profile
   */
  getMe: async () => {
    return await api.get('/auth/me');
  },
};
