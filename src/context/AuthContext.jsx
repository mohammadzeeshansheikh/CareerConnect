import { useState } from 'react';
import { authService } from '../services/authService.js';
import { ROLES, STORAGE_KEYS } from '../utils/constants.js';
import { AuthContext } from './authContextObject.js';

function loadStoredUser() {
  try {
    const fromLocal = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
    if (fromLocal) return JSON.parse(fromLocal);
    const fromSession = sessionStorage.getItem(STORAGE_KEYS.AUTH_USER);
    if (fromSession) return JSON.parse(fromSession);
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function persistUserSession(userData, rememberMe = true) {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    if (!userData) return;
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(userData));
    } else {
      sessionStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(userData));
    }
  } catch {
    // Ignore storage write errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);
  const [loading, setLoading] = useState(false);

  const login = async (email, password, rememberMe = true) => {
    setLoading(true);
    try {
      const authenticatedUser = await authService.login(email, password);
      setUser(authenticatedUser);
      persistUserSession(authenticatedUser, rememberMe);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    try {
      const createdUser = await authService.register(formData);
      setUser(createdUser);
      persistUserSession(createdUser, true);
      return createdUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    persistUserSession(null);
  };

  const updateCurrentUser = (updatedUser) => {
    setUser(updatedUser);
    const rememberInLocal = Boolean(localStorage.getItem(STORAGE_KEYS.AUTH_USER));
    persistUserSession(updatedUser, rememberInLocal);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === ROLES.ADMIN,
        isUser: user?.role === ROLES.USER,
        loading,
        login,
        register,
        logout,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
