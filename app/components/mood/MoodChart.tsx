// src/components/mood/MoodChart.tsx
"use client";

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp } from "lucide-react";

interface MoodChartProps {
  data: Array<{
    date: string;
    mood: number;
    emotion?: string;
  }>;
  loading?: boolean;
}

export function MoodChart({ data, loading }: MoodChartProps) {
  const [view, setView] = useState<"line" | "area">("line");
  const [period, setPeriod] = useState<"week" | "month">("week");

  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="text-center text-gray-500">
          <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No mood data yet</p>
          <p className="text-sm">Start tracking your mood to see patterns</p>
        </div>
      </div>
    );
  }

  const ChartComponent = view === "line" ? LineChart : AreaChart;
  const DataComponent = view === "line" ? Line : Area;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="space-x-2">
          <Button
            variant={view === "line" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("line")}
          >
            Line
          </Button>
          <Button
            variant={view === "area" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("area")}
          >
            Area
          </Button>
        </div>
        <div className="space-x-2">
          <Button
            variant={period === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => setPeriod("week")}
          >
            Week
          </Button>
          <Button
            variant={period === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => setPeriod("month")}
          >
            Month
          </Button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ChartComponent data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
          <XAxis 
            dataKey="date" 
            className="text-xs fill-gray-500"
          />
          <YAxis 
            domain={[0, 10]} 
            className="text-xs fill-gray-500"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              border: "none",
              borderRadius: "8px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          />
          <DataComponent
            type="monotone"
            dataKey="mood"
            stroke="#8b5cf6"
            fill="url(#colorMood)"
            strokeWidth={2}
          />
          <defs>
            <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}