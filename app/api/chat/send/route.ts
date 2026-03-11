// src/app/api/chat/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { OpenAI } from "openai";
import { prisma } from "@/lib/db/client";
import { NotificationService } from "@/lib/notifications/push";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a compassionate mental health assistant. Your role is to:
- Provide emotional support and active listening
- Suggest coping strategies when appropriate
- Never diagnose or replace professional help
- Recognize crisis situations and recommend professional help
- Be warm, empathetic, and non-judgmental
- Keep responses concise and supportive

If you detect someone is in crisis, gently suggest they contact crisis services.`;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, sessionId } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Get or create chat session
    let chatSession;
    if (sessionId) {
      chatSession = await prisma.chatSession.findUnique({
        where: { id: sessionId },
      });
    }

    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          userId: session.user.id,
          title: message.substring(0, 50),
        },
      });
    }

    // Save user message
    await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        content: message,
        role: "user",
      },
    });

    // Analyze sentiment for crisis detection
    const sentimentResponse = await openai.moderations.create({
      input: message,
    });

    const isCrisis = sentimentResponse.results[0]?.flagged;

    if (isCrisis) {
      await NotificationService.sendNotification(session.user.id, {
        title: "We're here for you 💙",
        body: "It sounds like you're going through a difficult time. Would you like to speak with a crisis counselor?",
        data: { type: "crisis", severity: "high" },
      });
    }

    // Get AI response
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...(await getRecentMessages(chatSession.id)),
        { role: "user", content: message },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;

    // Save AI response
    await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        content: aiResponse || "",
        role: "assistant",
      },
    });

    // Include crisis resources if detected
    let response = aiResponse;
    if (isCrisis) {
      response += "\n\nIf you need immediate support:\n" +
        "• Crisis Lifeline: 988\n" +
        "• Crisis Text Line: Text HOME to 741741\n" +
        "• Emergency: 911";
    }

    return NextResponse.json({
      message: response,
      sessionId: chatSession.id,
      isCrisis,
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}

async function getRecentMessages(sessionId: string) {
  const messages = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { timestamp: "desc" },
    take: 10,
  });

  return messages.reverse().map(msg => ({
    role: msg.role as "user" | "assistant",
    content: msg.content,
  }));
}