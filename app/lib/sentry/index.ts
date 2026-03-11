// src/lib/sentry/index.ts
import * as Sentry from '@sentry/nextjs';
import { BrowserTracing } from '@sentry/tracing';

export function initSentry() {
  if (process.env.NODE_ENV === 'production') {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
      
      // Performance monitoring
      integrations: [new BrowserTracing()],
      tracesSampleRate: 0.1, // Sample 10% of transactions
      
      // Error sampling
      sampleRate: 0.2, // Sample 20% of errors in production
      
      // Attach stack traces
      attachStacktrace: true,
      
      // Denylist URLs
      denyUrls: [
        /https?:\/\/(.*?)\.adobedtm\.com/,
        /https?:\/\/localhost:3000\/_next\/static/,
      ],
      
      // Before send callback
      beforeSend(event, hint) {
        // Don't send if it's a known non-actionable error
        if (event.exception?.values?.[0]?.type === 'AbortError') {
          return null;
        }
        
        // Add user context if available
        const user = getCurrentUser();
        if (user) {
          event.user = {
            id: user.id,
            email: user.email,
          };
        }
        
        return event;
      },
      
      // Before breadcrumb callback
      beforeBreadcrumb(breadcrumb, hint) {
        // Don't log sensitive data
        if (breadcrumb.category === 'xhr' && breadcrumb.data?.url) {
          const url = new URL(breadcrumb.data.url);
          if (url.pathname.includes('/api/auth')) {
            return null;
          }
        }
        return breadcrumb;
      },
    });
  }
}

// Custom Sentry wrapper
export const sentry = {
  captureException: (error: Error, context?: Record<string, any>) => {
    Sentry.captureException(error, {
      extra: context,
    });
  },
  
  captureMessage: (message: string, level: Sentry.SeverityLevel) => {
    Sentry.captureMessage(message, level);
  },
  
  setUser: (user: { id: string; email: string }) => {
    Sentry.setUser(user);
  },
  
  clearUser: () => {
    Sentry.setUser(null);
  },
  
  addBreadcrumb: (breadcrumb: Sentry.Breadcrumb) => {
    Sentry.addBreadcrumb(breadcrumb);
  },
};