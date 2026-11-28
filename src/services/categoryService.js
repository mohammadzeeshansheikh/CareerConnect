import api, { createCollectionFallback, requestWithFallback } from './api.js';

const categoriesFallback = createCollectionFallback('categories');

export const categoryService = {
  async getAll() {
    return requestWithFallback(
      () => api.get('/categories'),
      () => categoriesFallback.getAll()
    );
  },

  async create(payload) {
    const record = {
      ...payload,
      id: payload.id || `cat-${Date.now()}`,
      status: payload.status || 'Active',
    };
    return requestWithFallback(
      () => api.post('/categories', record),
      () => categoriesFallback.create(record)
    );
  },

  async update(id, payload) {
    return requestWithFallback(
      () => api.put(`/categories/${id}`, { ...payload, id }),
      () => categoriesFallback.update(id, payload)
    );
  },

  async patch(id, partial) {
    return requestWithFallback(
      () => api.patch(`/categories/${id}`, partial),
      () => categoriesFallback.patch(id, partial)
    );
  },

  async remove(id) {
    return requestWithFallback(
      () => api.delete(`/categories/${id}`),
      () => categoriesFallback.remove(id)
    );
  },
};
