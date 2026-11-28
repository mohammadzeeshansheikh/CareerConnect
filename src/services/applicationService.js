import api, { createCollectionFallback, requestWithFallback } from './api.js';

const applicationsFallback = createCollectionFallback('applications');
const savedJobsFallback = createCollectionFallback('savedJobs');

export const applicationService = {
  async getAll(params = {}) {
    return requestWithFallback(
      () => api.get('/applications', { params }),
      () => applicationsFallback.getAll(params)
    );
  },

  async getByUser(userId) {
    return requestWithFallback(
      () => api.get('/applications', { params: { userId } }),
      () => applicationsFallback.getAll({ userId })
    );
  },

  async create(payload) {
    const record = {
      ...payload,
      id: payload.id || `app-${Date.now()}`,
      appliedDate: payload.appliedDate || new Date().toISOString().split('T')[0],
      status: payload.status || 'Pending',
    };
    return requestWithFallback(
      () => api.post('/applications', record),
      () => applicationsFallback.create(record)
    );
  },

  async patch(id, partial) {
    return requestWithFallback(
      () => api.patch(`/applications/${id}`, partial),
      () => applicationsFallback.patch(id, partial)
    );
  },

  async remove(id) {
    return requestWithFallback(
      () => api.delete(`/applications/${id}`),
      () => applicationsFallback.remove(id)
    );
  },

  // Saved Jobs
  async getSavedJobs(userId) {
    return requestWithFallback(
      () => api.get('/savedJobs', { params: { userId } }),
      () => savedJobsFallback.getAll({ userId })
    );
  },

  async saveJob({ userId, jobId }) {
    const record = {
      id: `save-${Date.now()}`,
      userId,
      jobId,
      savedDate: new Date().toISOString().split('T')[0],
    };
    return requestWithFallback(
      () => api.post('/savedJobs', record),
      () => savedJobsFallback.create(record)
    );
  },

  async removeSavedJob(id) {
    return requestWithFallback(
      () => api.delete(`/savedJobs/${id}`),
      () => savedJobsFallback.remove(id)
    );
  },
};
