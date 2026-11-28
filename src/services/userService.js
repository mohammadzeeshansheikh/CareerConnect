import { hashDemoCredential } from '../utils/authDemo.js';
import api, { createCollectionFallback, requestWithFallback } from './api.js';

const usersFallback = createCollectionFallback('users');

function sanitize(user) {
  if (!user) return null;
  const copy = { ...user };
  delete copy.passwordHash;
  return copy;
}

export const userService = {
  async getAll() {
    const list = await requestWithFallback(
      () => api.get('/users'),
      () => usersFallback.getAll()
    );
    return list.map(sanitize);
  },

  async getById(id) {
    const user = await requestWithFallback(
      () => api.get(`/users/${id}`),
      () => usersFallback.getById(id)
    );
    if (!user) throw new Error('User not found.');
    return sanitize(user);
  },

  async create(payload) {
    const record = {
      ...payload,
      id: payload.id || `user-${Date.now()}`,
      passwordHash: hashDemoCredential(payload.password || 'User@1234'),
      registrationDate: payload.registrationDate || new Date().toISOString().split('T')[0],
      status: payload.status || 'Active',
      skills: Array.isArray(payload.skills) ? payload.skills : [],
    };
    delete record.password;

    const created = await requestWithFallback(
      () => api.post('/users', record),
      () => usersFallback.create(record)
    );
    return sanitize(created);
  },

  async update(id, payload) {
    const existing = await requestWithFallback(
      () => api.get(`/users/${id}`),
      () => usersFallback.getById(id)
    );
    const merged = {
      ...existing,
      ...payload,
      id,
    };
    const updated = await requestWithFallback(
      () => api.put(`/users/${id}`, merged),
      () => usersFallback.update(id, merged)
    );
    return sanitize(updated);
  },

  async patch(id, partial) {
    const updated = await requestWithFallback(
      () => api.patch(`/users/${id}`, partial),
      () => usersFallback.patch(id, partial)
    );
    return sanitize(updated);
  },

  async remove(id) {
    return requestWithFallback(
      () => api.delete(`/users/${id}`),
      () => usersFallback.remove(id)
    );
  },
};
