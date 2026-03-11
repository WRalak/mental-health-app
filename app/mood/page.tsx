// src/app/mood/page.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import Link from "next/link";
import { Heart, TrendingUp, Calendar, ArrowLeft } from "lucide-react";

export default function MoodPage() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const moods = [
    { value: 1, emoji: "😢", label: "Very Sad", color: "from-blue-400 to-blue-600" },
    { value: 2, emoji: "😔", label: "Sad", color: "from-blue-300 to-blue-500" },
    { value: 3, emoji: "😐", label: "Neutral", color: "from-gray-400 to-gray-600" },
    { value: 4, emoji: "🙂", label: "Good", color: "from-green-400 to-green-600" },
    { value: 5, emoji: "😊", label: "Happy", color: "from-yellow-400 to-yellow-600" },
  ];

  const handleSubmit = () => {
    if (selectedMood) {
      // Here you would save the mood entry
      console.log("Mood saved:", selectedMood, notes);
      // Redirect back to dashboard
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Heart className="w-6 h-6 text-primary" />
                <span className="font-semibold">Mood Check-in</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">How are you feeling?</h1>
          <p className="text-muted-foreground">
            Take a moment to check in with yourself. Your feelings are valid.
          </p>
        </motion.div>

        {/* Mood Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-8"
        >
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 text-center">Select your mood</h2>
            <div className="grid grid-cols-5 gap-4">
              {moods.map((mood, index) => (
                <motion.button
                  key={mood.value}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedMood(mood.value)}
                  className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
                    selectedMood === mood.value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${mood.color} flex items-center justify-center mb-2`}>
                    <span className="text-2xl">{mood.emoji}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{mood.label}</span>
                </motion.button>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Notes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-8"
        >
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Add notes (optional)</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's on your mind? What might be contributing to this mood?"
              className="w-full h-32 p-3 border border-border rounded-lg bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </Card>
        </motion.div>

        {/* Recent Moods */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mb-8"
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Moods</h2>
              <Button variant="ghost" size="sm">
                <TrendingUp className="w-4 h-4 mr-2" />
                View Trends
              </Button>
            </div>
            <div className="space-y-3">
              {[
                { date: "Today", mood: "😊", label: "Happy" },
                { date: "Yesterday", mood: "🙂", label: "Good" },
                { date: "2 days ago", mood: "😐", label: "Neutral" },
              ].map((entry, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{entry.mood}</span>
                    <div>
                      <p className="font-medium">{entry.label}</p>
                      <p className="text-sm text-muted-foreground">{entry.date}</p>
                    </div>
                  </div>
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-center"
        >
          <Button
            onClick={handleSubmit}
            disabled={!selectedMood}
            className="w-full max-w-xs"
          >
            Save Mood Check-in
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
