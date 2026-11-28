import api, { createCollectionFallback, requestWithFallback } from './api.js';

const companiesFallback = createCollectionFallback('companies');

export const companyService = {
  async getAll(params = {}) {
    return requestWithFallback(
      () => api.get('/companies', { params }),
      () => companiesFallback.getAll(params)
    );
  },

  async getById(id) {
    const company = await requestWithFallback(
      () => api.get(`/companies/${id}`),
      () => companiesFallback.getById(id)
    );
    if (!company) throw new Error('Company not found.');
    return company;
  },

  async create(payload) {
    const record = {
      ...payload,
      id: payload.id || `comp-${Date.now()}`,
      status: payload.status || 'Active',
    };
    return requestWithFallback(
      () => api.post('/companies', record),
      () => companiesFallback.create(record)
    );
  },

  async update(id, payload) {
    return requestWithFallback(
      () => api.put(`/companies/${id}`, { ...payload, id }),
      () => companiesFallback.update(id, payload)
    );
  },

  async patch(id, partial) {
    return requestWithFallback(
      () => api.patch(`/companies/${id}`, partial),
      () => companiesFallback.patch(id, partial)
    );
  },

  async remove(id) {
    return requestWithFallback(
      () => api.delete(`/companies/${id}`),
      () => companiesFallback.remove(id)
    );
  },
};
