import api from '../axios';

export const shippingApi = {
  quote: (cep, subtotal) => api.get('/api/shipping/quote', { params: { cep, subtotal } }),
};
