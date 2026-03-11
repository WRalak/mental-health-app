// src/app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { 
  Brain, 
  Heart, 
  MessageCircle, 
  Moon, 
  TrendingUp, 
  Calendar,
  Shield,
  User
} from "lucide-react";

export default function DashboardPage() {
  const [isAnonymous, setIsAnonymous] = useState(false);

  useEffect(() => {
    // Check if user is in anonymous mode
    const anonymousMode = localStorage.getItem("anonymousMode");
    setIsAnonymous(anonymousMode === "true");
  }, []);

  const quickActions = [
    {
      icon: Brain,
      title: "AI Chat",
      description: "Talk to your AI companion",
      href: "/chat",
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: Heart,
      title: "Mood Check-in",
      description: "How are you feeling today?",
      href: "/mood",
      color: "from-pink-500 to-pink-600"
    },
    {
      icon: Moon,
      title: "Meditation",
      description: "Quick mindfulness exercise",
      href: "/meditation",
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: MessageCircle,
      title: "Journal",
      description: "Write your thoughts",
      href: "/journal",
      color: "from-green-500 to-green-600"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <Brain className="w-8 h-8 text-primary" />
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  MindfulSpace
                </span>
              </Link>
              
              {isAnonymous && (
                <div className="flex items-center space-x-2 bg-muted px-3 py-1 rounded-full">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Anonymous Mode</span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/profile">
                <Button variant="ghost" size="sm">
                  <User className="w-4 h-4 mr-2" />
                  {isAnonymous ? "Guest" : "Profile"}
                </Button>
              </Link>
              {!isAnonymous && (
                <Link href="/settings">
                  <Button variant="ghost" size="sm">Settings</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">
            Welcome back{isAnonymous ? " (Guest)" : ""}! 👋
          </h1>
          <p className="text-muted-foreground">
            How are you feeling today? Let's take a moment to check in.
          </p>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Mood</p>
                <p className="text-2xl font-bold text-primary">Good 😊</p>
              </div>
              <Heart className="w-8 h-8 text-pink-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Streak</p>
                <p className="text-2xl font-bold text-primary">7 days</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Last Check-in</p>
                <p className="text-2xl font-bold text-primary">Today</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-500" />
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                whileHover={{ y: -5 }}
                className="group"
              >
                <Link href={action.href}>
                  <Card className="p-6 h-full transition-all hover:shadow-lg cursor-pointer">
                    <div className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold mb-2">{action.title}</h3>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Anonymous Mode Notice */}
        {isAnonymous && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-8"
          >
            <Card className="p-6 border-primary/20 bg-primary/5">
              <div className="flex items-start space-x-4">
                <Shield className="w-6 h-6 text-primary mt-1" />
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-2">
                    You're browsing anonymously
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your data is stored locally on your device. Create an account anytime to sync your data across devices.
                  </p>
                  <div className="flex space-x-4">
                    <Link href="/signup">
                      <Button size="sm">Create Account</Button>
                    </Link>
                    <Link href="/settings">
                      <Button variant="outline" size="sm">Manage Data</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}
