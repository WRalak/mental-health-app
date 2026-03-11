// src/components/dashboard/StreakCounter.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { useSession } from "next-auth/react";

export function StreakCounter() {
  const { data: session } = useSession();
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user) {
      fetchStreak();
    }
  }, [session]);

  const fetchStreak = async () => {
    try {
      const response = await fetch("/api/user/streak");
      const data = await response.json();
      setStreak(data.streak);
    } catch (error) {
      console.error("Failed to fetch streak:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="text-center"
    >
      <div className="relative inline-block">
        <Flame className="w-16 h-16 text-orange-500" />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute inset-0 bg-orange-500 rounded-full opacity-20 blur-xl"
        />
      </div>
      <div className="mt-2">
        <span className="text-4xl font-bold text-orange-500">{streak}</span>
        <span className="text-gray-600 dark:text-gray-400 ml-2">days</span>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
        Current Streak
      </p>
      {streak > 0 && (
        <p className="text-xs text-green-600 dark:text-green-400 mt-2">
          🔥 You're on fire! Keep it up!
        </p>
      )}
    </motion.div>
  );
}