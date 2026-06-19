/**
 * Base API client — FastAPI-ready fetch wrapper.
 * All service modules use this instead of raw fetch().
 *
 * Features:
 * - Reads VITE_API_BASE_URL from env
 * - Attaches Bearer token from session storage
 * - Handles 401 → auto session-expiry flow
 * - Centralized error handling — no sensitive details leaked
 * - Falls back to mock localStorage data when API unavailable
 */

import { getAuthToken, clearAuthToken } from '../utils/storage';
import logger from '../utils/logger';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

/**
 * Core request function.
 * @param {string} path - API path (e.g. '/api/auth/login')
 * @param {RequestInit & { params?: Record<string, string> }} [options]
 * @returns {Promise<any>}
 */
export async function request(path, options = {}) {
  const { params, ...fetchOptions } = options;

  // Build URL with optional query params
  const url = new URL(`${API_BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  // Attach auth token if available
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...fetchOptions.headers,
  };

  try {
    const response = await fetch(url.toString(), { ...fetchOptions, headers });

    // Handle 401 — session expired
    if (response.status === 401) {
      clearAuthToken();
      window.dispatchEvent(new CustomEvent('auth:session-expired'));
      throw new ApiError('Session expired. Please sign in again.', 401);
    }

    // Handle non-OK responses
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const body = await response.json();
        message = body?.detail ?? body?.message ?? message;
      } catch {}
      throw new ApiError(message, response.status);
    }

    // Parse JSON response
    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      return await response.json();
    }
    return await response.text();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    // Network error (API unreachable) — log and propagate
    logger.warn('[API] Network error:', err?.message);
    throw new ApiError('Unable to reach server. Please check your connection.', 0);
  }
}

/** Structured API error with status code */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Convenience methods
export const api = {
  get: (path, options) => request(path, { method: 'GET', ...options }),
  post: (path, body, options) => request(path, { method: 'POST', body: JSON.stringify(body), ...options }),
  put: (path, body, options) => request(path, { method: 'PUT', body: JSON.stringify(body), ...options }),
  patch: (path, body, options) => request(path, { method: 'PATCH', body: JSON.stringify(body), ...options }),
  delete: (path, options) => request(path, { method: 'DELETE', ...options }),
};

export default api;
