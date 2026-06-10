import api from '../../axios';

export const adminProductsApi = {
  getAll: (params) => api.get('/api/admin/products', { params }),
  create: (data) => api.post('/api/admin/products', data),
  update: (id, data) => api.put(`/api/admin/products/${id}`, data),
  toggle: (id) => api.patch(`/api/admin/products/${id}/toggle`),
};
