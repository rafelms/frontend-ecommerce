import api from '../axios';

export const ordersApi = {
  checkout: (data) => api.post('/api/orders/checkout', data),
  getAll: (params) => api.get('/api/orders', { params }),
  getById: (id) => api.get(`/api/orders/${id}`),
};
