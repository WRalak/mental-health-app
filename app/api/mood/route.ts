// src/app/api/mood/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '../../lib/db/client';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    const userId = session?.user ? (session.user as any).id : null;
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Mock data for now - replace with actual database query
    const moods = [
      {
        id: '1',
        userId: userId,
        mood: 7,
        emotion: 'happy',
        notes: 'Feeling good today',
        factors: ['exercise', 'sleep'],
        timestamp: new Date().toISOString(),
        createdAt: new Date().toISOString()
      }
    ];

    return NextResponse.json(moods);
  } catch (error) {
    console.error('Failed to fetch mood entries:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    
    const userId = session?.user ? (session.user as any).id : null;
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    
    // Mock response for now - replace with actual database query
    const mood = {
      id: Date.now().toString(),
      userId: userId,
      ...body,
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    return NextResponse.json(mood);
  } catch (error) {
    console.error('Failed to create mood entry:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}