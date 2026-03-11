// src/app/meditation/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import Link from "next/link";
import { Moon, Play, Pause, RotateCcw, ArrowLeft, Volume2 } from "lucide-react";

interface MeditationSession {
  id: string;
  title: string;
  duration: number; // in seconds
  type: "breathing" | "mindfulness" | "body-scan";
  description: string;
}

export default function MeditationPage() {
  const [selectedSession, setSelectedSession] = useState<MeditationSession | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentPhase, setCurrentPhase] = useState("");

  const sessions: MeditationSession[] = [
    {
      id: "1",
      title: "Quick Breathing",
      duration: 180, // 3 minutes
      type: "breathing",
      description: "Simple breathing exercise to calm your mind",
    },
    {
      id: "2",
      title: "Mindful Moment",
      duration: 300, // 5 minutes
      type: "mindfulness",
      description: "Present moment awareness meditation",
    },
    {
      id: "3",
      title: "Body Scan",
      duration: 600, // 10 minutes
      type: "body-scan",
      description: "Progressive relaxation through body awareness",
    },
    {
      id: "4",
      title: "Deep Relaxation",
      duration: 900, // 15 minutes
      type: "mindfulness",
      description: "Extended meditation for deep relaxation",
    },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            setIsPlaying(false);
            handleSessionComplete();
          }
          return Math.max(0, newTime);
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isPlaying, timeRemaining]);

  const handleSessionComplete = () => {
    setCurrentPhase("Great job! Take a moment to notice how you feel.");
    setTimeout(() => {
      setSelectedSession(null);
      setCurrentPhase("");
      setTimeRemaining(0);
    }, 3000);
  };

  const startSession = (session: MeditationSession) => {
    setSelectedSession(session);
    setTimeRemaining(session.duration);
    setIsPlaying(true);
    setCurrentPhase(getPhaseMessage(session.type, session.duration));
  };

  const getPhaseMessage = (type: string, duration: number): string => {
    switch (type) {
      case "breathing":
        return "Focus on your breath. Inhale slowly... exhale gently...";
      case "mindfulness":
        return "Bring your attention to the present moment. Notice thoughts without judgment.";
      case "body-scan":
        return "Starting from your toes, slowly bring awareness to each part of your body.";
      default:
        return "Relax and let go...";
    }
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const resetSession = () => {
    if (selectedSession) {
      setTimeRemaining(selectedSession.duration);
      setIsPlaying(false);
      setCurrentPhase(getPhaseMessage(selectedSession.type, selectedSession.duration));
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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
                <Moon className="w-6 h-6 text-primary" />
                <span className="font-semibold">Meditation</span>
              </div>
            </div>
            <Button variant="ghost" size="sm">
              <Volume2 className="w-4 h-4 mr-2" />
              Sound
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {!selectedSession ? (
          // Session Selection
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Choose Your Meditation</h1>
              <p className="text-muted-foreground">
                Take a moment for yourself. Select a meditation that fits your schedule.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {sessions.map((session, index) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="p-6 cursor-pointer hover:shadow-lg transition-all" onClick={() => startSession(session)}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">{session.title}</h3>
                        <p className="text-muted-foreground text-sm mb-3">{session.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{Math.floor(session.duration / 60)} min</span>
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
                            {session.type.replace("-", " ")}
                          </span>
                        </div>
                      </div>
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Play className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          // Active Session
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <Card className="p-8 max-w-2xl mx-auto">
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">{selectedSession.title}</h2>
                <p className="text-muted-foreground">{selectedSession.description}</p>
              </div>

              {/* Timer Display */}
              <div className="mb-8">
                <div className="text-6xl font-bold text-primary mb-4">
                  {formatTime(timeRemaining)}
                </div>
                <div className="text-lg text-muted-foreground min-h-[2rem]">
                  {currentPhase}
                </div>
              </div>

              {/* Breathing Circle Animation */}
              <motion.div
                className="w-32 h-32 mx-auto mb-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"
                animate={{
                  scale: isPlaying ? [1, 1.2, 1] : 1,
                }}
                transition={{
                  duration: 4,
                  repeat: isPlaying ? Infinity : 0,
                  ease: "easeInOut",
                }}
              />

              {/* Controls */}
              <div className="flex items-center justify-center space-x-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={resetSession}
                  disabled={timeRemaining === selectedSession.duration}
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  onClick={togglePlayPause}
                  className="w-16 h-16"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6" />
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedSession(null);
                    setIsPlaying(false);
                    setTimeRemaining(0);
                    setCurrentPhase("");
                  }}
                >
                  End Session
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
