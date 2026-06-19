/**
 * Production-safe logger.
 * In production (import.meta.env.PROD === true), all logs are suppressed.
 * In development, logs behave normally.
 */

const isProd = import.meta.env.PROD;

export const logger = {
  /** Log general info — silenced in production */
  log: (...args) => {
    if (!isProd) console.log(...args); // eslint-disable-line no-console
  },

  /** Log warnings — silenced in production */
  warn: (...args) => {
    if (!isProd) console.warn(...args); // eslint-disable-line no-console
  },

  /** Log errors — silenced in production to avoid leaking stack traces */
  error: (...args) => {
    if (!isProd) console.error(...args); // eslint-disable-line no-console
    // In production, errors should be sent to a monitoring service (e.g. Sentry)
    // Example: Sentry.captureException(args[0]);
  },

  /** Log debug info — only in development */
  debug: (...args) => {
    if (!isProd) console.debug(...args); // eslint-disable-line no-console
  },
};

export default logger;
