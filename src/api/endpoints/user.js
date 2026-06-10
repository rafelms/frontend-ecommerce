import api from '../axios';

export const userApi = {
  getProfile: () => api.get('/api/user/profile'),
  updateProfile: (data) => api.put('/api/user/profile', data),
  changePassword: (data) => api.patch('/api/user/profile/password', data),
  acceptPrivacy: () => api.patch('/api/user/profile/privacy'),

  getAddresses: () => api.get('/api/user/addresses'),
  addAddress: (data) => api.post('/api/user/addresses', data),
  updateAddress: (id, data) => api.put(`/api/user/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/api/user/addresses/${id}`),

  getPaymentMethods: () => api.get('/api/user/payment-methods'),
  deletePaymentMethod: (id) => api.delete(`/api/user/payment-methods/${id}`),
  setDefaultPaymentMethod: (id) => api.patch(`/api/user/payment-methods/${id}/default`),
};
