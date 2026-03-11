// src/components/dashboard/QuickActions.tsx
"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Moon, BookOpen, MessageCircle, Activity } from "lucide-react";
import Link from "next/link";

export function QuickActions() {
  const actions = [
    { icon: Activity, label: "Track Mood", href: "/mood-tracker", color: "blue" },
    { icon: BookOpen, label: "New Journal", href: "/journal/new", color: "green" },
    { icon: MessageCircle, label: "Chat Now", href: "/chat", color: "purple" },
    { icon: Moon, label: "Meditate", href: "/meditation", color: "orange" },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="rounded-full w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
          <Plus className="w-6 h-6" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {actions.map((action, index) => (
          <motion.div
            key={action.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <DropdownMenuItem asChild>
              <Link href={action.href} className="flex items-center space-x-2 cursor-pointer">
                <action.icon className={`w-4 h-4 text-${action.color}-500`} />
                <span>{action.label}</span>
              </Link>
            </DropdownMenuItem>
          </motion.div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}