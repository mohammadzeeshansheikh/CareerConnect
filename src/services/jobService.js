import api, { createCollectionFallback, requestWithFallback } from './api.js';

const jobsFallback = createCollectionFallback('jobs');

export const jobService = {
  async getAll(params = {}) {
    return requestWithFallback(
      () => api.get('/jobs', { params }),
      () => jobsFallback.getAll(params)
    );
  },

  async getById(id) {
    const job = await requestWithFallback(
      () => api.get(`/jobs/${id}`),
      () => jobsFallback.getById(id)
    );
    if (!job) throw new Error('Job posting not found.');
    return job;
  },

  async create(payload) {
    const record = {
      ...payload,
      id: payload.id || `job-${Date.now()}`,
      postedDate: payload.postedDate || new Date().toISOString().split('T')[0],
      status: payload.status || 'Active',
    };
    return requestWithFallback(
      () => api.post('/jobs', record),
      () => jobsFallback.create(record)
    );
  },

  async update(id, payload) {
    return requestWithFallback(
      () => api.put(`/jobs/${id}`, { ...payload, id }),
      () => jobsFallback.update(id, payload)
    );
  },

  async patch(id, partial) {
    return requestWithFallback(
      () => api.patch(`/jobs/${id}`, partial),
      () => jobsFallback.patch(id, partial)
    );
  },

  async remove(id) {
    return requestWithFallback(
      () => api.delete(`/jobs/${id}`),
      () => jobsFallback.remove(id)
    );
  },
};
