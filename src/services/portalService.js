import api, { createCollectionFallback, requestWithFallback } from './api.js';

const testimonialsFallback = createCollectionFallback('testimonials');
const messagesFallback = createCollectionFallback('messages');
const notificationsFallback = createCollectionFallback('notifications');
const settingsFallback = createCollectionFallback('settings');

export const portalService = {
  // Testimonials
  async getTestimonials(params = {}) {
    return requestWithFallback(
      () => api.get('/testimonials', { params }),
      () => testimonialsFallback.getAll(params)
    );
  },
  async createTestimonial(payload) {
    const record = {
      ...payload,
      id: payload.id || `test-${Date.now()}`,
      approved: Boolean(payload.approved),
    };
    return requestWithFallback(
      () => api.post('/testimonials', record),
      () => testimonialsFallback.create(record)
    );
  },
  async updateTestimonial(id, payload) {
    return requestWithFallback(
      () => api.put(`/testimonials/${id}`, { ...payload, id }),
      () => testimonialsFallback.update(id, payload)
    );
  },
  async patchTestimonial(id, partial) {
    return requestWithFallback(
      () => api.patch(`/testimonials/${id}`, partial),
      () => testimonialsFallback.patch(id, partial)
    );
  },
  async removeTestimonial(id) {
    return requestWithFallback(
      () => api.delete(`/testimonials/${id}`),
      () => testimonialsFallback.remove(id)
    );
  },

  // Contact Messages
  async getMessages() {
    return requestWithFallback(
      () => api.get('/messages'),
      () => messagesFallback.getAll()
    );
  },
  async createMessage(payload) {
    const record = {
      ...payload,
      id: payload.id || `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    return requestWithFallback(
      () => api.post('/messages', record),
      () => messagesFallback.create(record)
    );
  },
  async patchMessage(id, partial) {
    return requestWithFallback(
      () => api.patch(`/messages/${id}`, partial),
      () => messagesFallback.patch(id, partial)
    );
  },
  async removeMessage(id) {
    return requestWithFallback(
      () => api.delete(`/messages/${id}`),
      () => messagesFallback.remove(id)
    );
  },

  // Notifications
  async getNotifications(userId) {
    return requestWithFallback(
      () => api.get('/notifications', { params: { userId } }),
      () => notificationsFallback.getAll({ userId })
    );
  },
  async createNotification(payload) {
    const record = {
      ...payload,
      id: payload.id || `notif-${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString().split('T')[0],
    };
    return requestWithFallback(
      () => api.post('/notifications', record),
      () => notificationsFallback.create(record)
    );
  },
  async patchNotification(id, partial) {
    return requestWithFallback(
      () => api.patch(`/notifications/${id}`, partial),
      () => notificationsFallback.patch(id, partial)
    );
  },
  async removeNotification(id) {
    return requestWithFallback(
      () => api.delete(`/notifications/${id}`),
      () => notificationsFallback.remove(id)
    );
  },

  // Portal Settings
  async getSettings() {
    const list = await requestWithFallback(
      () => api.get('/settings'),
      () => settingsFallback.getAll()
    );
    return list[0] || null;
  },
  async updateSettings(id, payload) {
    return requestWithFallback(
      () => api.put(`/settings/${id}`, { ...payload, id }),
      () => settingsFallback.update(id, payload)
    );
  },
};
