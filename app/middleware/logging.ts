// src/middleware/logging.ts
import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { v4 as uuidv4 } from 'uuid';

export async function loggingMiddleware(req: NextRequest) {
  const requestId = uuidv4();
  const startTime = Date.now();

  // Add request ID to headers
  req.headers.set('x-request-id', requestId);

  // Log request
  logger.info('API Request', {
    requestId,
    method: req.method,
    url: req.url,
    ip: req.ip || req.headers.get('x-forwarded-for'),
    userAgent: req.headers.get('user-agent'),
    timestamp: new Date().toISOString(),
  });

  // Capture response
  const response = NextResponse.next();
  
  // Log response after completion
  const duration = Date.now() - startTime;
  logger.info('API Response', {
    requestId,
    duration: `${duration}ms`,
    status: response.status,
  });

  // Add request ID to response headers
  response.headers.set('x-request-id', requestId);

  return response;
}

// Apply to all API routes
export const config = {
  matcher: '/api/:path*',
};