import api from '../axios';

export const cartApi = {
  get: () => api.get('/api/cart'),
  addItem: (productId, quantity) => api.post('/api/cart/items', { productId, quantity }),
  removeItem: (productId) => api.delete(`/api/cart/items/${productId}`),
};
