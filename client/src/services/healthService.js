import api from './api.js';

export const healthService = {
  getHealth: async () => {
    return await api.get('/health');
  },
};
