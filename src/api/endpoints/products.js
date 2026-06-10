import api from '../axios';

export const productsApi = {
  getAll: (params) => api.get('/api/products', { params }),
  getOnSale: (params) => api.get('/api/products/on-sale', { params }),
  getBySlug: (slug) => api.get(`/api/products/${slug}`),
};
