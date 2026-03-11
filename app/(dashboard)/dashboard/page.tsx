// src/app/(dashboard)/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { MoodChart } from "@/components/mood/MoodChart";
import { JournalPreview } from "@/components/journal/JournalPreview";
import { DailyQuote } from "@/components/dashboard/DailyQuote";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { StreakCounter } from "@/components/dashboard/StreakCounter";
import { useMood } from "@/hooks/useMood";
import { useJournal } from "@/hooks/useJournal";
import { useSession } from "next-auth/react";
import {
  Activity,
  BookOpen,
  Calendar,
  Heart,
  MessageCircle,
  Moon,
  Sun,
} from "lucide-react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { moods, loading: moodsLoading } = useMood();
  const { entries, loading: entriesLoading } = useJournal();
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 18) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {greeting}, {session?.user?.name?.split(" ")[0] || "Friend"}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                How are you feeling today?
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <QuickActions />
            </div>
          </motion.div>

          {/* Daily Quote */}
          <motion.div variants={itemVariants}>
            <DailyQuote />
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 glass-morphism hover:shadow-lg transition-all">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                  <Heart className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Mood Score</p>
                  <p className="text-2xl font-semibold">8.5/10</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 glass-morphism hover:shadow-lg transition-all">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                  <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Journal Entries</p>
                  <p className="text-2xl font-semibold">{entries.length}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 glass-morphism hover:shadow-lg transition-all">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full">
                  <Activity className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Current Streak</p>
                  <p className="text-2xl font-semibold">7 days</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 glass-morphism hover:shadow-lg transition-all">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-full">
                  <MessageCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Chat Sessions</p>
                  <p className="text-2xl font-semibold">12</p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Mood Chart */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card className="p-6 glass-morphism">
                <h2 className="text-xl font-semibold mb-4">Mood Trends</h2>
                <MoodChart data={moods} loading={moodsLoading} />
              </Card>
            </motion.div>

            {/* Streak Counter */}
            <motion.div variants={itemVariants}>
              <Card className="p-6 glass-morphism">
                <h2 className="text-xl font-semibold mb-4">Your Progress</h2>
                <StreakCounter />
              </Card>
            </motion.div>
          </div>

          {/* Recent Journal Entries */}
          <motion.div variants={itemVariants}>
            <Card className="p-6 glass-morphism">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Recent Journal Entries</h2>
                <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm">
                  View All
                </button>
              </div>
              <JournalPreview entries={entries.slice(0, 3)} loading={entriesLoading} />
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}