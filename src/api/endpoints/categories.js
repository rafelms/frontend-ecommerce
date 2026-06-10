import api from '../axios';

export const categoriesApi = {
  getAll: () => api.get('/api/categories'),
};
