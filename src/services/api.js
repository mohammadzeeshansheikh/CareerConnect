import axios from 'axios';
import initialDb from '../../db.json';
import { APP_CONFIG } from '../utils/constants.js';

const DEMO_DB_STORAGE_KEY = 'careerconnect_demo_db_v2_in';

export const api = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 3000,
});

export function extractErrorMessage(error) {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return 'An unexpected network error occurred. Please try again.';
}

function getDemoDb() {
  try {
    const raw = localStorage.getItem(DEMO_DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      let mutated = false;
      Object.keys(initialDb).forEach((key) => {
        if (!(key in parsed)) {
          parsed[key] = structuredClone(initialDb[key]);
          mutated = true;
        }
      });
      if (mutated) {
        saveDemoDb(parsed);
      }
      return parsed;
    }
  } catch {
    // Ignore storage read error
  }
  const seeded = structuredClone(initialDb);
  try {
    localStorage.setItem(DEMO_DB_STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore storage write error
  }
  return seeded;
}

function saveDemoDb(db) {
  try {
    localStorage.setItem(DEMO_DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage write error
  }
}

export function createCollectionFallback(collectionName) {
  return {
    getAll: (params = {}) => {
      const db = getDemoDb();
      let list = [...(db[collectionName] || [])];
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== '') {
          list = list.filter((item) => String(item[key]) === String(val));
        }
      });
      return list;
    },
    getById: (id) => {
      const db = getDemoDb();
      return (db[collectionName] || []).find((item) => item.id === id) || null;
    },
    create: (payload) => {
      const db = getDemoDb();
      const record = {
        ...payload,
        id: payload.id || `${collectionName}-${Date.now()}`,
      };
      db[collectionName] = [...(db[collectionName] || []), record];
      saveDemoDb(db);
      return record;
    },
    update: (id, payload) => {
      const db = getDemoDb();
      const updated = { ...payload, id };
      db[collectionName] = (db[collectionName] || []).map((item) =>
        item.id === id ? updated : item
      );
      saveDemoDb(db);
      return updated;
    },
    patch: (id, partial) => {
      const db = getDemoDb();
      let updatedItem = null;
      db[collectionName] = (db[collectionName] || []).map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...partial };
          return updatedItem;
        }
        return item;
      });
      saveDemoDb(db);
      return updatedItem;
    },
    remove: (id) => {
      const db = getDemoDb();
      db[collectionName] = (db[collectionName] || []).filter((item) => item.id !== id);
      saveDemoDb(db);
      return { id };
    },
  };
}

export async function requestWithFallback(axiosCall, fallbackCall) {
  try {
    const response = await axiosCall();
    return response.data;
  } catch (error) {
    if (!error.response && typeof fallbackCall === 'function') {
      return fallbackCall();
    }
    throw new Error(extractErrorMessage(error), { cause: error });
  }
}

export default api;
