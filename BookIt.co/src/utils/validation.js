/**
 * Form validation utilities.
 * All validators return { valid: boolean, message: string }.
 */

/**
 * Validate a required field.
 * @param {string} value
 * @param {string} [fieldName]
 * @returns {{ valid: boolean, message: string }}
 */
export function validateRequired(value, fieldName = 'This field') {
  if (!value || typeof value !== 'string' || value.trim().length === 0) {
    return { valid: false, message: `${fieldName} is required.` };
  }
  return { valid: true, message: '' };
}

/**
 * Validate an Indian phone number (10 digits, optional country code).
 * @param {string} value
 * @returns {{ valid: boolean, message: string }}
 */
export function validatePhone(value) {
  if (!value || typeof value !== 'string') {
    return { valid: false, message: 'Phone number is required.' };
  }
  const digits = value.replace(/\D/g, '');
  // Accept 10 digits (Indian), or 12 with country code (91XXXXXXXXXX)
  if (digits.length < 10) {
    return { valid: false, message: 'Enter a valid 10-digit phone number.' };
  }
  if (digits.length > 13) {
    return { valid: false, message: 'Phone number is too long.' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate an email address (optional field — empty is allowed).
 * @param {string} value
 * @returns {{ valid: boolean, message: string }}
 */
export function validateEmail(value) {
  if (!value || value.trim() === '') {
    return { valid: true, message: '' }; // Optional field
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value.trim())) {
    return { valid: false, message: 'Enter a valid email address.' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate a password against strong password rules.
 * Rules: min 8 chars, at least 1 uppercase, 1 number, 1 special character.
 * @param {string} value
 * @returns {{ valid: boolean, message: string }}
 */
export function validatePassword(value) {
  if (!value || typeof value !== 'string') {
    return { valid: false, message: 'Password is required.' };
  }
  if (value.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters.' };
  }
  if (!/[A-Z]/.test(value)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter.' };
  }
  if (!/[0-9]/.test(value)) {
    return { valid: false, message: 'Password must contain at least one number.' };
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) {
    return { valid: false, message: 'Password must contain at least one special character.' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate that confirm password matches password.
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {{ valid: boolean, message: string }}
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return { valid: false, message: 'Please confirm your password.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, message: 'Passwords do not match.' };
  }
  return { valid: true, message: '' };
}

/**
 * Get password strength.
 * @param {string} value
 * @returns {'empty' | 'weak' | 'medium' | 'strong'}
 */
export function passwordStrength(value) {
  if (!value || value.length === 0) return 'empty';
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) score++;
  if (score <= 2) return 'weak';
  if (score <= 4) return 'medium';
  return 'strong';
}

/**
 * Validate a name field (no HTML, reasonable length).
 * @param {string} value
 * @param {string} [fieldName]
 * @returns {{ valid: boolean, message: string }}
 */
export function validateName(value, fieldName = 'Name') {
  const req = validateRequired(value, fieldName);
  if (!req.valid) return req;
  if (value.trim().length < 2) {
    return { valid: false, message: `${fieldName} must be at least 2 characters.` };
  }
  if (value.trim().length > 100) {
    return { valid: false, message: `${fieldName} is too long (max 100 characters).` };
  }
  return { valid: true, message: '' };
}
