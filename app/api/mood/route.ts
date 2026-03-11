// src/app/api/mood/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { logger, auditLogger } from '@/lib/logger';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db/client';

export async function POST(req: NextRequest) {
  const requestId = req.headers.get('x-request-id');
  
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      logger.warn('Unauthorized mood entry attempt', {
        requestId,
        ip: req.ip,
      });
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    
    logger.debug('Creating mood entry', {
      requestId,
      userId: session.user.id,
      mood: body.mood,
    });

    const mood = await prisma.moodEntry.create({
      data: {
        ...body,
        userId: session.user.id,
      },
    });

    // Audit log for sensitive action
    auditLogger.log('MOOD_CREATED', session.user.id, {
      requestId,
      moodId: mood.id,
      mood: body.mood,
    });

    logger.info('Mood entry created', {
      requestId,
      userId: session.user.id,
      moodId: mood.id,
    });

    return NextResponse.json(mood);
  } catch (error) {
    logger.error('Failed to create mood entry', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}