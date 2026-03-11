// src/app/journal/page.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card } from "../components/ui/Card";
import { Textarea } from "../components/ui/Textarea";
import Link from "next/link";
import { MessageCircle, Calendar, Heart, ArrowLeft, Plus, Search } from "lucide-react";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: Date;
  mood: string;
  tags: string[];
}

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([
    {
      id: "1",
      title: "Feeling Grateful",
      content: "Today was a good day. I'm grateful for the small things - the morning coffee, the sunshine, and a supportive conversation with a friend.",
      date: new Date(),
      mood: "😊",
      tags: ["gratitude", "friends", "positive"],
    },
    {
      id: "2",
      title: "Challenging Morning",
      content: "Woke up feeling anxious about work. Took some deep breaths and went for a walk. It helped clear my mind.",
      date: new Date(Date.now() - 86400000),
      mood: "😐",
      tags: ["anxiety", "coping", "mindfulness"],
    },
  ]);

  const [isWriting, setIsWriting] = useState(false);
  const [newEntry, setNewEntry] = useState({
    title: "",
    content: "",
    mood: "😐",
    tags: "",
  });
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSaveEntry = () => {
    if (newEntry.title && newEntry.content) {
      const entry: JournalEntry = {
        id: Date.now().toString(),
        title: newEntry.title,
        content: newEntry.content,
        date: new Date(),
        mood: newEntry.mood,
        tags: newEntry.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      };
      setEntries([entry, ...entries]);
      setNewEntry({ title: "", content: "", mood: "😐", tags: "" });
      setIsWriting(false);
    }
  };

  const moods = ["😢", "😔", "😐", "🙂", "😊"];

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
                <MessageCircle className="w-6 h-6 text-primary" />
                <span className="font-semibold">Journal</span>
              </div>
            </div>
            <Button onClick={() => setIsWriting(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Entry
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search entries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {/* New Entry Form */}
        {isWriting && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8"
          >
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">New Journal Entry</h2>
              <div className="space-y-4">
                <div>
                  <Input
                    placeholder="Entry title..."
                    value={newEntry.title}
                    onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
                  />
                </div>
                <div>
                  <Textarea
                    placeholder="What's on your mind?"
                    value={newEntry.content}
                    onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                    className="min-h-[150px]"
                  />
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Mood:</span>
                    <div className="flex space-x-2">
                      {moods.map((mood) => (
                        <button
                          key={mood}
                          onClick={() => setNewEntry({ ...newEntry, mood })}
                          className={`text-2xl transition-transform hover:scale-110 ${
                            newEntry.mood === mood ? "scale-125" : ""
                          }`}
                        >
                          {mood}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <Input
                    placeholder="Tags (comma separated)..."
                    value={newEntry.tags}
                    onChange={(e) => setNewEntry({ ...newEntry, tags: e.target.value })}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleSaveEntry}>Save Entry</Button>
                  <Button variant="outline" onClick={() => setIsWriting(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Journal Entries */}
        <div className="space-y-6">
          {filteredEntries.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2">{entry.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{entry.date.toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4" />
                        <span>{entry.mood}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl">{entry.mood}</div>
                </div>
                
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  {entry.content}
                </p>
                
                {entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {entry.tags.map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredEntries.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No entries found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm ? "Try a different search term" : "Start your journaling journey"}
            </p>
            {!searchTerm && (
              <Button onClick={() => setIsWriting(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Write Your First Entry
              </Button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
