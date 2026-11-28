import api, { createCollectionFallback, requestWithFallback } from './api.js';

const trackerFallback = createCollectionFallback('trackedApplications');

export const trackerService = {
  async getByUser(userId) {
    return requestWithFallback(
      () => api.get('/trackedApplications', { params: { userId } }),
      () => trackerFallback.getAll({ userId })
    );
  },

  async create(payload) {
    const record = {
      ...payload,
      id: payload.id || `track-${Date.now()}`,
      appliedDate: payload.appliedDate || new Date().toISOString().split('T')[0],
      status: payload.status || 'Applied',
    };
    return requestWithFallback(
      () => api.post('/trackedApplications', record),
      () => trackerFallback.create(record)
    );
  },

  async patch(id, partial) {
    return requestWithFallback(
      () => api.patch(`/trackedApplications/${id}`, partial),
      () => trackerFallback.patch(id, partial)
    );
  },

  async update(id, payload) {
    return requestWithFallback(
      () => api.put(`/trackedApplications/${id}`, payload),
      () => trackerFallback.update(id, payload)
    );
  },

  async remove(id) {
    return requestWithFallback(
      () => api.delete(`/trackedApplications/${id}`),
      () => trackerFallback.remove(id)
    );
  },
};
