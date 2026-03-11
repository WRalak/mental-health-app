// src/components/journal/JournalEditor.tsx
"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  Save,
  Mic,
  StopCircle,
  Tag,
  Lock,
  Globe,
  Sparkles,
} from "lucide-react";

interface JournalEditorProps {
  initialData?: {
    title?: string;
    content?: string;
    tags?: string[];
    isPrivate?: boolean;
  };
  entryId?: string;
}

export function JournalEditor({ initialData, entryId }: JournalEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [isPrivate, setIsPrivate] = useState(initialData?.isPrivate ?? true);
  const [isRecording, setIsRecording] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: "audio/wav" });
        await transcribeAudio(audioBlob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      toast.success("Recording started...");
    } catch (error) {
      toast.error("Could not access microphone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      toast.success("Recording stopped");
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      
      if (data.text) {
        setContent(prev => prev + " " + data.text);
        toast.success("Transcription added to journal");
      }
    } catch (error) {
      toast.error("Failed to transcribe audio");
    }
  };

  const analyzeSentiment = async () => {
    if (!content.trim()) {
      toast.error("Write something first");
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze-sentiment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });

      const data = await response.json();
      
      toast.success(
        `Sentiment: ${data.sentiment} (Confidence: ${Math.round(data.confidence * 100)}%)`
      );
    } catch (error) {
      toast.error("Failed to analyze sentiment");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) {
      toast.error("Please write something");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(entryId ? `/api/journal/${entryId}` : "/api/journal", {
        method: entryId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          tags,
          isPrivate,
        }),
      });

      if (!response.ok) throw new Error("Failed to save");

      toast.success(entryId ? "Journal updated!" : "Journal saved!");
      router.push("/journal");
    } catch (error) {
      toast.error("Failed to save journal");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <Input
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xl font-semibold border-none focus-visible:ring-0 px-0"
          />
        </div>

        <div className="relative">
          <Textarea
            placeholder="Write your thoughts..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            className="resize-none"
          />
          <div className="absolute bottom-2 right-2 space-x-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={analyzeSentiment}
              disabled={isAnalyzing}
            >
              <Sparkles className={`w-4 h-4 ${isAnalyzing ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Tag className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium">Tags</span>
          </div>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map(tag => (
              <motion.span
                key={tag}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm flex items-center"
              >
                #{tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-2 hover:text-blue-900 dark:hover:text-blue-100"
                >
                  ×
                </button>
              </motion.span>
            ))}
          </div>
          <div className="flex space-x-2">
            <Input
              placeholder="Add a tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button onClick={handleAddTag} variant="outline">
              Add
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant={isRecording ? "destructive" : "outline"}
              size="sm"
              onClick={isRecording ? stopRecording : startRecording}
            >
              {isRecording ? (
                <>
                  <StopCircle className="w-4 h-4 mr-2" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Voice Journal
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPrivate(!isPrivate)}
            >
              {isPrivate ? (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Private
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4 mr-2" />
                  Public
                </>
              )}
            </Button>
          </div>

          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-gradient-to-r from-blue-600 to-purple-600"
          >
            <Save className={`w-4 h-4 mr-2 ${isSaving ? "animate-spin" : ""}`} />
            {isSaving ? "Saving..." : "Save Entry"}
          </Button>
        </div>
      </div>
    </Card>
  );
}