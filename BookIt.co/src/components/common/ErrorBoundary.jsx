import { Component } from 'react';
import logger from '@/utils/logger';

/**
 * React Error Boundary — catches render errors.
 * In production, hides error details from users.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logger.error('[ErrorBoundary] Caught render error:', error, info);
    // In production, send to monitoring service here (e.g. Sentry)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
          <div className="bg-white ring-1 ring-zinc-200 rounded-3xl p-10 max-w-md text-center">
            <div className="size-16 mx-auto rounded-2xl bg-zinc-100 grid place-items-center mb-6">
              <span className="text-3xl">⚠️</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">Something went wrong</h1>
            <p className="text-sm text-zinc-500 mt-2">
              We're sorry — an unexpected error occurred. Please refresh the page or try again later.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 bg-zinc-900 text-zinc-50 px-6 py-3 rounded-xl text-sm font-semibold"
            >
              Refresh page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
