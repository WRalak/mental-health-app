// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: "USER" | "THERAPIST" | "ADMIN";
  anonymousMode: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MoodEntry {
  id: string;
  userId: string;
  mood: number;
  emotion: string | null;
  notes: string | null;
  factors: string[];
  timestamp: Date;
  createdAt: Date;
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string | null;
  content: string;
  sentiment: number | null;
  tags: string[];
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string | null;
  messages: ChatMessage[];
  startedAt: Date;
  endedAt: Date | null;
  sentiment: number | null;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  content: string;
  role: "user" | "assistant";
  sentiment: number | null;
  timestamp: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  data: any | null;
  createdAt: Date;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  type: "daily" | "weekly" | "monthly";
  target: number | null;
  progress: number;
  streak: number;
  startDate: Date;
  endDate: Date | null;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreference {
  id: string;
  userId: string;
  theme: "light" | "dark" | "system";
  notifications: boolean;
  emailReminders: boolean;
  pushNotifications: boolean;
  privacyMode: boolean;
  dataRetention: number;
}

export interface Therapist {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  specialties: string[];
  license: string;
  verified: boolean;
  rating: number | null;
  availability: any | null;
}

export interface Appointment {
  id: string;
  userId: string;
  therapistId: string;
  dateTime: Date;
  duration: number;
  type: "video" | "chat" | "in-person";
  status: "scheduled" | "completed" | "cancelled";
  notes: string | null;
  meetingLink: string | null;
  createdAt: Date;
  updatedAt: Date;
}