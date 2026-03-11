// src/components/chat/MessageBubble.tsx
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bot, User } from "lucide-react";
import { format } from "date-fns";

interface MessageBubbleProps {
  message: {
    id: string;
    content: string;
    role: "user" | "assistant";
    timestamp: Date;
    sentiment?: number;
  };
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, x: isUser ? 20 : -20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      className={cn("flex", isUser ? "justify-end" : "justify-start")}
    >
      <div className={cn("flex max-w-[80%]", isUser ? "flex-row-reverse" : "flex-row")}>
        <Avatar className={cn("w-8 h-8", isUser ? "ml-2" : "mr-2")}>
          {isUser ? (
            <>
              <AvatarImage src="/avatars/user.png" />
              <AvatarFallback className="bg-blue-500">
                <User className="w-4 h-4 text-white" />
              </AvatarFallback>
            </>
          ) : (
            <>
              <AvatarImage src="/avatars/bot.png" />
              <AvatarFallback className="bg-purple-500">
                <Bot className="w-4 h-4 text-white" />
              </AvatarFallback>
            </>
          )}
        </Avatar>

        <div>
          <div
            className={cn(
              "rounded-2xl px-4 py-2",
              isUser
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            )}
          >
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className={cn("text-xs text-gray-500 mt-1", isUser ? "text-right" : "text-left")}>
            {format(message.timestamp, "HH:mm")}
          </div>
        </div>
      </div>
    </motion.div>
  );
}