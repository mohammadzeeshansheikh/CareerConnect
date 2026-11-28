import { hashDemoCredential } from '../utils/authDemo.js';
import { ROLES } from '../utils/constants.js';
import api, { createCollectionFallback, requestWithFallback } from './api.js';

const usersFallback = createCollectionFallback('users');

function sanitizeUser(user) {
  if (!user) return null;
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
}

export const authService = {
  // Demonstration-only login against JSON Server mock users.
  // Production systems must authenticate and issue session cookies/tokens on a secure backend.
  async login(email, password) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const digest = hashDemoCredential(password);

    const users = await requestWithFallback(
      () => api.get('/users', { params: { email: normalizedEmail } }),
      () => usersFallback.getAll({ email: normalizedEmail })
    );

    const matched = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.passwordHash === digest
    );

    if (!matched) {
      throw new Error('Invalid email or password.');
    }
    if (matched.status === 'Inactive') {
      throw new Error('Your account is currently deactivated. Please contact support.');
    }

    return sanitizeUser(matched);
  },

  // New registrations always receive the USER role; ADMIN cannot be self-assigned.
  async register({ fullName, email, phone, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const existingUsers = await requestWithFallback(
      () => api.get('/users', { params: { email: normalizedEmail } }),
      () => usersFallback.getAll({ email: normalizedEmail })
    );

    if (existingUsers.length > 0) {
      throw new Error('An account with this email address already exists.');
    }

    const newUserPayload = {
      id: `user-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: hashDemoCredential(password),
      role: ROLES.USER,
      status: 'Active',
      registrationDate: new Date().toISOString().split('T')[0],
      location: '',
      headline: 'Job Seeker',
      summary: '',
      skills: [],
      education: '',
      experience: '',
      resumeName: '',
    };

    const created = await requestWithFallback(
      () => api.post('/users', newUserPayload),
      () => usersFallback.create(newUserPayload)
    );

    return sanitizeUser(created);
  },

  async resetDemoPassword(email, newPassword) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const users = await requestWithFallback(
      () => api.get('/users', { params: { email: normalizedEmail } }),
      () => usersFallback.getAll({ email: normalizedEmail })
    );

    if (users.length === 0) {
      throw new Error('No account found with that email address.');
    }

    const target = users[0];
    const updated = await requestWithFallback(
      () =>
        api.patch(`/users/${target.id}`, {
          passwordHash: hashDemoCredential(newPassword),
        }),
      () =>
        usersFallback.patch(target.id, {
          passwordHash: hashDemoCredential(newPassword),
        })
    );

    return sanitizeUser(updated);
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await requestWithFallback(
      () => api.get(`/users/${userId}`),
      () => usersFallback.getById(userId)
    );

    if (!user) {
      throw new Error('User record not found.');
    }

    if (user.passwordHash !== hashDemoCredential(currentPassword)) {
      throw new Error('Current password is incorrect.');
    }

    const updated = await requestWithFallback(
      () =>
        api.patch(`/users/${userId}`, {
          passwordHash: hashDemoCredential(newPassword),
        }),
      () =>
        usersFallback.patch(userId, {
          passwordHash: hashDemoCredential(newPassword),
        })
    );

    return sanitizeUser(updated);
  },
};
