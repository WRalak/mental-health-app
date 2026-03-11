// src/app/(auth)/anonymous/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Checkbox } from "../../components/ui/Checkbox";
import { toast } from "react-hot-toast";
import Link from "next/link";
import { Brain, Shield, Eye, EyeOff, Sparkles } from "lucide-react";

export default function AnonymousPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showDataInfo, setShowDataInfo] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const handleAnonymousAccess = async () => {
    if (!agreeTerms) {
      toast.error("Please agree to the terms to continue anonymously");
      return;
    }

    setIsLoading(true);

    try {
      // Store anonymous mode in localStorage
      localStorage.setItem("anonymousMode", "true");
      localStorage.setItem("anonymousConsent", new Date().toISOString());
      
      toast.success("Welcome! You're now in anonymous mode");
      router.push("/dashboard");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: Shield,
      title: "Complete Privacy",
      description: "No personal information required. Your data stays on your device.",
    },
    {
      icon: Brain,
      title: "Full Access",
      description: "Access all core features including mood tracking and AI chat.",
    },
    {
      icon: Eye,
      title: "Data Control",
      description: "You control your data. Delete it anytime with one click.",
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-background dark:via-background dark:to-muted py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center"
          >
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-2xl">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <h2 className="mt-6 text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Anonymous Mode
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Experience MindfulSpace without creating an account
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.3 }}
              className="bg-card p-4 rounded-lg border border-border"
            >
              <feature.icon className="w-6 h-6 text-primary mb-2" />
              <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
              <p className="text-xs text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Main Card */}
        <Card className="p-6 glass-morphism">
          <div className="space-y-6">
            {/* Privacy Notice */}
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <h4 className="font-semibold text-foreground mb-2">
                    Your Privacy Matters
                  </h4>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>• No email or personal information required</li>
                    <li>• Your data is stored locally on your device</li>
                    <li>• We can't identify or track you</li>
                    <li>• Delete your data anytime with one click</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Data Information Toggle */}
            <div className="border border-border rounded-lg p-4">
              <button
                onClick={() => setShowDataInfo(!showDataInfo)}
                className="flex items-center justify-between w-full text-left"
              >
                <span className="text-sm font-medium text-foreground">
                  What data is collected?
                </span>
                {showDataInfo ? (
                  <EyeOff className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <Eye className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
              
              {showDataInfo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-3 text-sm text-muted-foreground space-y-2"
                >
                  <p>In anonymous mode, we collect:</p>
                  <ul className="ml-4 space-y-1">
                    <li>• Mood entries and journal content</li>
                    <li>• Chat conversations with AI</li>
                    <li>• App usage patterns (for improvement)</li>
                  </ul>
                  <p className="text-xs mt-2">
                    All data is encrypted and stored only on your device.
                  </p>
                </motion.div>
              )}
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="anonymous-terms"
                checked={agreeTerms}
                onCheckedChange={setAgreeTerms}
              />
              <label htmlFor="anonymous-terms" className="text-sm text-muted-foreground leading-relaxed">
                I understand that I'm using MindfulSpace anonymously. 
                My data will be stored locally on my device and I can delete it at any time. 
                I agree to the{" "}
                <Link href="/terms" className="text-primary hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleAnonymousAccess}
                disabled={!agreeTerms || isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin mr-2" />
                    Setting up anonymous mode...
                  </div>
                ) : (
                  "Continue Anonymously"
                )}
              </Button>

              <div className="text-center">
                <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
                  ← Back to sign in
                </Link>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer Note */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            You can always create an account later to sync your data across devices.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
