import api from '../../axios';

export const adminOrdersApi = {
  getAll: (params) => api.get('/api/admin/orders', { params }),
  getById: (id) => api.get(`/api/admin/orders/${id}`),
  updateStatus: (id, data) => api.patch(`/api/admin/orders/${id}/status`, data),
};
