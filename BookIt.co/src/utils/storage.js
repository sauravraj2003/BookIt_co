/**
 * Secure localStorage/sessionStorage wrapper.
 * - Wraps all access in try/catch for SSR safety
 * - Provides expiry-based session token management
 * - Dispatches custom events for cross-tab state sync
 */

/** Safe localStorage read */
export function readLocal(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** Safe localStorage write */
export function writeLocal(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(`store:${key}`));
  } catch {
    // Storage quota exceeded or private mode — fail silently
  }
}

/** Safe localStorage remove */
export function removeLocal(key) {
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent(`store:${key}`));
  } catch {}
}

/** Safe sessionStorage read */
export function readSession(key, fallback = null) {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** Safe sessionStorage write */
export function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/** Safe sessionStorage remove */
export function removeSession(key) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {}
}

// ---- Token management ----
const TOKEN_KEY = 'bookit:token';
const TOKEN_EXPIRY_KEY = 'bookit:token_expiry';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Store auth token securely.
 * @param {string} token
 */
export function storeAuthToken(token) {
  const expiry = Date.now() + SESSION_DURATION_MS;
  writeLocal(TOKEN_KEY, token);
  writeLocal(TOKEN_EXPIRY_KEY, expiry);
}

/**
 * Retrieve auth token (returns null if expired).
 * @returns {string | null}
 */
export function getAuthToken() {
  const token = readLocal(TOKEN_KEY);
  const expiry = readLocal(TOKEN_EXPIRY_KEY, 0);
  if (!token || Date.now() > expiry) {
    clearAuthToken();
    return null;
  }
  return token;
}

/** Clear auth token and expiry (logout) */
export function clearAuthToken() {
  removeLocal(TOKEN_KEY);
  removeLocal(TOKEN_EXPIRY_KEY);
}

/**
 * Check if session is expired.
 * @returns {boolean}
 */
export function isSessionExpired() {
  const expiry = readLocal(TOKEN_EXPIRY_KEY, 0);
  return Date.now() > expiry;
}

/**
 * Secure logout — clears all auth-related storage.
 */
export function secureLogout() {
  clearAuthToken();
  removeLocal('campus:auth');
  removeLocal('campus:cart');
  // Note: Orders and other data are kept for history
}
