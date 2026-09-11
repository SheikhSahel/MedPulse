'use client';

/**
 * Sentry error monitoring — lightweight wrapper.
 * If SENTRY_DSN is not set, all calls are no-ops.
 * In production, set SENTRY_DSN env var to enable error tracking.
 */

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

interface SentryError {
  message: string;
  stack?: string;
  component?: string;
  extra?: Record<string, any>;
}

// Queue for errors before Sentry SDK loads
const errorQueue: SentryError[] = [];

function captureException(error: SentryError) {
  // Console log in development
  if (process.env.NODE_ENV === 'development') {
    console.error('[Error Monitor]', error.message, error.stack, error.extra);
    return;
  }

  // In production, if Sentry DSN is configured, send to Sentry
  if (SENTRY_DSN) {
    try {
      // Dynamic import to avoid bundling Sentry SDK when not configured
      import('@sentry/nextjs' as any).then((Sentry: any) => {
        Sentry.captureException(new Error(error.message), {
          extra: error.extra,
          tags: { component: error.component },
        });
      }).catch(() => {
        // Sentry SDK not available — log to console
        console.error('[Error Monitor]', error.message);
      });
    } catch {
      console.error('[Error Monitor]', error.message);
    }
  }
}

function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Error Monitor ${level}]`, message);
    return;
  }

  if (SENTRY_DSN) {
    try {
      import('@sentry/nextjs' as any).then((Sentry: any) => {
        Sentry.captureMessage(message, level);
      }).catch(() => {});
    } catch {
      console.log(`[Error Monitor ${level}]`, message);
    }
  }
}

function setUser(user: { id: string; email?: string; role?: string }) {
  if (SENTRY_DSN) {
    try {
      import('@sentry/nextjs' as any).then((Sentry: any) => {
        Sentry.setUser(user);
      }).catch(() => {});
    } catch {}
  }
}

function setTag(key: string, value: string) {
  if (SENTRY_DSN) {
    try {
      import('@sentry/nextjs' as any).then((Sentry: any) => {
        Sentry.setTag(key, value);
      }).catch(() => {});
    } catch {}
  }
}

// Global error handlers
export function initErrorMonitoring() {
  if (typeof window === 'undefined') return;

  // Catch unhandled errors
  window.addEventListener('error', (event) => {
    captureException({
      message: event.message || 'Unhandled error',
      stack: event.error?.stack,
      extra: { filename: event.filename, lineno: event.lineno, colno: event.colno },
    });
  });

  // Catch unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    captureException({
      message: reason?.message || reason || 'Unhandled promise rejection',
      stack: reason?.stack,
    });
  });
}

export const errorMonitor = {
  captureException,
  captureMessage,
  setUser,
  setTag,
};
