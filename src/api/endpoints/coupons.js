import api from '../axios';

export const couponsApi = {
  validate: (code, userId, subtotal) =>
    api.get('/api/coupons/validate', { params: { code, userId, subtotal } }),
};
