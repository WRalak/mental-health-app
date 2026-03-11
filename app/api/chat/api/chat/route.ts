// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, chatLimiter } from '@/middleware/rate-limit';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth';
import { prisma } from '@/lib/db/client';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  // Apply rate limiting
  const rateLimitResponse = await rateLimit(req, chatLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message } = await req.json();

    // Check user's daily usage
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const messageCount = await prisma.chatMessage.count({
      where: {
        userId: session.user.id,
        timestamp: {
          gte: today,
        },
      },
    });

    // Limit free users to 50 messages per day
    if (messageCount >= 50) {
      return NextResponse.json(
        { error: 'Daily message limit reached' },
        { status: 429 }
      );
    }

    // Process chat message
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: message }],
    });

    return NextResponse.json({
      response: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}