/**
 * Auth service — FastAPI-ready endpoints.
 * Currently wired to the localStorage mock store.
 * Replace the mock implementations with real API calls when backend is ready.
 */

import api from './api';
import { storeAuthToken, clearAuthToken } from '../utils/storage';
import logger from '../utils/logger';

// ---- Mock flag: set to false when real backend is available ----
const USE_MOCK = true;

/**
 * Sign in with phone + password.
 * @param {{ phone: string, password: string }} credentials
 * @returns {Promise<{ user: object, token: string } | null>}
 */
export async function login({ phone, password }) {
  if (USE_MOCK) {
    // Mock implementation — deferred to store.js useAuth().signIn
    logger.debug('[auth] mock login called');
    return null; // Actual auth done in useAuth hook
  }
  const data = await api.post('/api/auth/login', { phone, password });
  storeAuthToken(data.access_token);
  return data;
}

/**
 * Register a new user account.
 * @param {{ name: string, phone: string, email?: string, password: string }} data
 * @returns {Promise<object>}
 */
export async function registerUser(data) {
  if (USE_MOCK) return null;
  return api.post('/api/auth/register/user', data);
}

/**
 * Register a new merchant account.
 * @param {{ ownerName: string, canteenName: string, phone: string, email?: string, password: string, deliveryAvailable: boolean }} data
 * @returns {Promise<object>}
 */
export async function registerMerchant(data) {
  if (USE_MOCK) return null;
  return api.post('/api/auth/register/merchant', data);
}

/**
 * Sign out — clear local token.
 * @returns {Promise<void>}
 */
export async function logout() {
  if (!USE_MOCK) {
    try { await api.post('/api/auth/logout', {}); } catch {}
  }
  clearAuthToken();
}

/**
 * Refresh access token.
 * @returns {Promise<string | null>}
 */
export async function refreshToken() {
  if (USE_MOCK) return null;
  try {
    const data = await api.post('/api/auth/refresh', {});
    storeAuthToken(data.access_token);
    return data.access_token;
  } catch {
    clearAuthToken();
    return null;
  }
}
