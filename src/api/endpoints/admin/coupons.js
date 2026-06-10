import api from '../../axios';

export const adminCouponsApi = {
  getAll: (params) => api.get('/api/admin/coupons', { params }),
  create: (data) => api.post('/api/admin/coupons', data),
  update: (id, data) => api.put(`/api/admin/coupons/${id}`, data),
  toggle: (id) => api.patch(`/api/admin/coupons/${id}/toggle`),
};
