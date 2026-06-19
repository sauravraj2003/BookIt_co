/**
 * Input sanitization utilities — XSS prevention.
 * Strips HTML tags and dangerous characters from user input.
 * Used before rendering any user-provided content.
 */

/**
 * Strip all HTML tags from a string.
 * Safe for rendering in textContent (not innerHTML).
 * @param {string} str
 * @returns {string}
 */
export function stripHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/<[^>]*>/g, '');
}

/**
 * Sanitize a plain text field — strips HTML and trims whitespace.
 * Use for names, messages, descriptions.
 * @param {string} value
 * @returns {string}
 */
export function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return stripHtml(value).trim();
}

/**
 * Sanitize a phone number — keep only digits, +, -, spaces, parentheses.
 * @param {string} value
 * @returns {string}
 */
export function sanitizePhone(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[^0-9+\-\s()]/g, '').trim();
}

/**
 * Sanitize an email field.
 * @param {string} value
 * @returns {string}
 */
export function sanitizeEmail(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>"';&]/g, '').trim().toLowerCase();
}

/**
 * Escape special HTML characters for safe innerHTML insertion (rare use cases).
 * Prefer textContent over innerHTML whenever possible.
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Sanitize a URL — only allow http/https schemes.
 * @param {string} url
 * @returns {string}
 */
export function sanitizeUrl(url) {
  if (typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (/^(https?:\/\/)/i.test(trimmed)) return trimmed;
  if (/^\//.test(trimmed)) return trimmed; // relative paths OK
  return '#';
}
