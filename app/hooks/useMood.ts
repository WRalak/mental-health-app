// src/hooks/useMood.ts
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

interface MoodEntry {
  id: string;
  mood: number;
  emotion: string;
  notes: string;
  factors: string[];
  timestamp: Date;
}

export function useMood() {
  const { data: session } = useSession();
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      fetchMoods();
    }
  }, [session]);

  const fetchMoods = async () => {
    try {
      const response = await fetch('/api/mood');
      if (!response.ok) throw new Error('Failed to fetch moods');
      const data = await response.json();
      setMoods(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch moods');
    } finally {
      setLoading(false);
    }
  };

  const addMood = async (entry: Omit<MoodEntry, 'id' | 'timestamp'>) => {
    try {
      const response = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });

      if (!response.ok) throw new Error('Failed to add mood');
      
      const newMood = await response.json();
      setMoods(prev => [newMood, ...prev]);
      toast.success('Mood tracked successfully!');
      
      return newMood;
    } catch (err) {
      toast.error('Failed to track mood');
      throw err;
    }
  };

  const getMoodStats = () => {
    if (moods.length === 0) return null;

    const average = moods.reduce((acc, curr) => acc + curr.mood, 0) / moods.length;
    const mostCommonEmotion = moods
      .map(m => m.emotion)
      .reduce((acc, curr) => {
        acc[curr] = (acc[curr] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    const topEmotion = Object.entries(mostCommonEmotion)
      .sort((a, b) => b[1] - a[1])[0]?.[0];

    return {
      average: Math.round(average * 10) / 10,
      total: moods.length,
      streak: calculateStreak(),
      topEmotion,
    };
  };

  const calculateStreak = () => {
    if (moods.length === 0) return 0;

    let streak = 1;
    const sortedMoods = [...moods].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    for (let i = 0; i < sortedMoods.length - 1; i++) {
      const current = new Date(sortedMoods[i].timestamp);
      const next = new Date(sortedMoods[i + 1].timestamp);
      
      const diffDays = Math.floor((current.getTime() - next.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  return {
    moods,
    loading,
    error,
    addMood,
    getMoodStats,
    refreshMoods: fetchMoods,
  };
}