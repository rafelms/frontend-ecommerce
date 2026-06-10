import api from '../../axios';

export const adminDashboardApi = {
  get: () => api.get('/api/admin/dashboard'),
};
