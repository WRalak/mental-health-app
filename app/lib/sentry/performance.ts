// src/lib/sentry/performance.ts
import * as Sentry from '@sentry/nextjs';
import { logger } from '@/lib/logger';

export async function monitorPerformance<T>(
  name: string,
  operation: () => Promise<T>,
  context?: Record<string, any>
): Promise<T> {
  const transaction = Sentry.startTransaction({
    name,
    op: 'function',
  });

  const startTime = Date.now();

  try {
    const result = await operation();
    
    const duration = Date.now() - startTime;
    
    // Log to our logger
    logger.info(`Performance: ${name}`, {
      duration: `${duration}ms`,
      ...context,
    });

    // Set transaction data
    transaction.setData('duration', duration);
    transaction.setData('context', context);
    
    return result;
  } catch (error) {
    transaction.setStatus('internal_error');
    throw error;
  } finally {
    transaction.finish();
  }
}

// Database query monitoring
export async function monitorQuery<T>(
  query: string,
  params: any[],
  operation: () => Promise<T>
): Promise<T> {
  return monitorPerformance(
    'database.query',
    operation,
    { query, params }
  );
}

// API route monitoring
export function withPerformanceMonitoring(handler: Function) {
  return async (req: Request, ...args: any[]) => {
    const url = new URL(req.url);
    const route = `${req.method} ${url.pathname}`;
    
    return monitorPerformance(
      `api.${route}`,
      () => handler(req, ...args),
      { query: Object.fromEntries(url.searchParams) }
    );
  };
}