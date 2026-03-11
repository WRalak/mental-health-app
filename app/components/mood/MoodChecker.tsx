// src/components/mood/MoodChecker.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-hot-toast";
import { useMood } from "@/hooks/useMood";
import {
  Smile,
  Frown,
  Meh,
  Angry,
  Heart,
  Coffee,
  Zap,
  Moon,
  Sun,
  Cloud,
  CloudRain,
} from "lucide-react";

interface MoodCheckerProps {
  onComplete?: () => void;
}

const moods = [
  { value: 10, icon: Smile, label: "Amazing", color: "green", emoji: "😊" },
  { value: 8, icon: Heart, label: "Good", color: "blue", emoji: "🙂" },
  { value: 6, icon: Meh, label: "Okay", color: "yellow", emoji: "😐" },
  { value: 4, icon: Cloud, label: "Low", color: "orange", emoji: "😕" },
  { value: 2, icon: CloudRain, label: "Bad", color: "red", emoji: "😔" },
  { value: 1, icon: Frown, label: "Awful", color: "purple", emoji: "😢" },
];

const emotions = [
  "Happy", "Sad", "Anxious", "Calm", "Stressed", "Energetic",
  "Tired", "Grateful", "Lonely", "Hopeful", "Overwhelmed", "Peaceful"
];

const factors = [
  { icon: Sun, label: "Weather" },
  { icon: Coffee, label: "Caffeine" },
  { icon: Moon, label: "Sleep" },
  { icon: Zap, label: "Exercise" },
  { icon: Heart, label: "Relationships" },
  { icon: Activity, label: "Work" },
];

export function MoodChecker({ onComplete }: MoodCheckerProps) {
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<string>("");
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const { addMood } = useMood();

  const handleMoodSelect = (value: number) => {
    setSelectedMood(value);
    setStep(2);
  };

  const handleEmotionSelect = (emotion: string) => {
    setSelectedEmotion(emotion);
    setStep(3);
  };

  const handleFactorToggle = (factor: string) => {
    setSelectedFactors(prev =>
      prev.includes(factor)
        ? prev.filter(f => f !== factor)
        : [...prev, factor]
    );
  };

  const handleSubmit = async () => {
    if (!selectedMood) return;

    try {
      await addMood({
        mood: selectedMood,
        emotion: selectedEmotion,
        factors: selectedFactors,
        notes,
      });

      toast.success("Mood tracked successfully!");
      
      if (onComplete) {
        onComplete();
      }

      // Reset form
      setStep(1);
      setSelectedMood(null);
      setSelectedEmotion("");
      setSelectedFactors([]);
      setNotes("");
    } catch (error) {
      toast.error("Failed to track mood");
    }
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">How are you feeling?</h3>
          <span className="text-sm text-gray-500">Step {step} of 4</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full mt-2">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
            initial={{ width: `${(step / 4) * 100}%` }}
            animate={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-3 gap-3"
          >
            {moods.map((mood) => {
              const Icon = mood.icon;
              return (
                <motion.button
                  key={mood.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleMoodSelect(mood.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedMood === mood.value
                      ? `border-${mood.color}-500 bg-${mood.color}-50 dark:bg-${mood.color}-900/20`
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto text-${mood.color}-500`} />
                  <span className="block text-sm mt-2">{mood.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Select the emotion that best describes how you feel:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {emotions.map((emotion) => (
                <Button
                  key={emotion}
                  variant={selectedEmotion === emotion ? "default" : "outline"}
                  onClick={() => handleEmotionSelect(emotion)}
                  className="text-sm"
                >
                  {emotion}
                </Button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">
              What factors are affecting your mood?
            </p>
            <div className="grid grid-cols-2 gap-3">
              {factors.map((factor) => {
                const Icon = factor.icon;
                const isSelected = selectedFactors.includes(factor.label);
                return (
                  <motion.button
                    key={factor.label}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleFactorToggle(factor.label)}
                    className={`p-3 rounded-lg border-2 flex items-center space-x-2 ${
                      isSelected
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isSelected ? "text-blue-500" : "text-gray-500"}`} />
                    <span className="text-sm">{factor.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Add any additional notes (optional):
            </p>
            <Textarea
              placeholder="Write your thoughts here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between mt-6">
        {step > 1 && (
          <Button variant="outline" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        {step < 4 ? (
          <Button
            className="ml-auto"
            disabled={
              (step === 1 && !selectedMood) ||
              (step === 2 && !selectedEmotion)
            }
            onClick={() => setStep(step + 1)}
          >
            Next
          </Button>
        ) : (
          <Button
            className="ml-auto bg-gradient-to-r from-blue-600 to-purple-600"
            onClick={handleSubmit}
          >
            Save Entry
          </Button>
        )}
      </div>
    </Card>
  );
}