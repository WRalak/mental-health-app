// src/middleware/rate-limit.ts
import { NextRequest, NextResponse } from 'next/server';
import { Redis } from 'ioredis';
import { RateLimiterRedis } from 'rate-limiter-flexible';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  enableOfflineQueue: false,
});

// General API rate limiter
export const apiLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'ratelimit:api',
  points: 100, // Number of points
  duration: 60, // Per 60 seconds
  blockDuration: 60 * 15, // Block for 15 minutes if exceeded
});

// Auth endpoints rate limiter (stricter)
export const authLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'ratelimit:auth',
  points: 5, // 5 attempts
  duration: 60 * 15, // Per 15 minutes
  blockDuration: 60 * 60, // Block for 1 hour
});

// Chat API rate limiter
export const chatLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'ratelimit:chat',
  points: 50, // 50 messages
  duration: 60 * 60, // Per hour
  blockDuration: 60 * 60 * 24, // Block for 24 hours
});

export async function rateLimit(
  req: NextRequest,
  limiter: RateLimiterRedis
): Promise<NextResponse | null> {
  try {
    const ip = req.ip || 
               req.headers.get('x-forwarded-for')?.split(',')[0] || 
               'unknown';
    
    await limiter.consume(ip);
    return null;
  } catch (error) {
    return new NextResponse(
      JSON.stringify({
        error: 'Too many requests',
        message: 'Please try again later',
        retryAfter: error.msBeforeNext / 1000,
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(Math.ceil(error.msBeforeNext / 1000)),
        },
      }
    );
  }
}