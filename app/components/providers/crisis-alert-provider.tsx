// src/components/providers/crisis-alert-provider.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useSession } from "next-auth/react";
import { toast } from "react-hot-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";

interface CrisisAlert {
  id: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  resources?: {
    name: string;
    phone: string;
    url?: string;
  }[];
}

interface CrisisAlertContextType {
  triggerCrisisAlert: (alert: Omit<CrisisAlert, "id">) => void;
  dismissAlert: (id: string) => void;
  activeAlerts: CrisisAlert[];
}

const CrisisAlertContext = createContext<CrisisAlertContextType | undefined>(undefined);

const crisisResources = [
  {
    name: "988 Suicide & Crisis Lifeline",
    phone: "988",
    url: "https://988lifeline.org",
  },
  {
    name: "Crisis Text Line",
    phone: "741741",
    url: "https://www.crisistextline.org",
  },
  {
    name: "Emergency Services",
    phone: "911",
  },
];

export function CrisisAlertProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [activeAlerts, setActiveAlerts] = useState<CrisisAlert[]>([]);
  const [currentAlert, setCurrentAlert] = useState<CrisisAlert | null>(null);

  useEffect(() => {
    // Monitor for crisis keywords in chat
    const checkForCrisisKeywords = (message: string) => {
      const crisisKeywords = [
        "suicide", "kill myself", "end my life", "want to die",
        "hurt myself", "self-harm", "can't go on", "no reason to live"
      ];

      const containsCrisis = crisisKeywords.some(keyword => 
        message.toLowerCase().includes(keyword)
      );

      if (containsCrisis) {
        triggerCrisisAlert({
          severity: "high",
          message: "It sounds like you're going through a difficult time. Would you like to speak with a crisis counselor?",
        });
      }
    };

    // Listen for chat messages
    const handleChatMessage = (event: CustomEvent) => {
      if (event.detail?.message) {
        checkForCrisisKeywords(event.detail.message);
      }
    };

    window.addEventListener('chat-message' as any, handleChatMessage);

    return () => {
      window.removeEventListener('chat-message' as any, handleChatMessage);
    };
  }, []);

  const triggerCrisisAlert = (alert: Omit<CrisisAlert, "id">) => {
    const newAlert: CrisisAlert = {
      ...alert,
      id: Math.random().toString(36).substring(7),
    };

    setActiveAlerts(prev => [...prev, newAlert]);
    setCurrentAlert(newAlert);

    // Show toast notification
    toast.error(
      <div className="flex flex-col">
        <span className="font-bold">🚨 Crisis Detected</span>
        <span className="text-sm">{alert.message}</span>
      </div>,
      {
        duration: 0,
        position: 'top-center',
      }
    );

    // Send notification to emergency contact if enabled
    if (session?.user) {
      fetch("/api/crisis/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session.user.id,
          severity: alert.severity,
          message: alert.message,
        }),
      });
    }
  };

  const dismissAlert = (id: string) => {
    setActiveAlerts(prev => prev.filter(alert => alert.id !== id));
    setCurrentAlert(null);
  };

  const handleGetHelp = () => {
    window.open("https://988lifeline.org", "_blank");
  };

  return (
    <CrisisAlertContext.Provider
      value={{
        triggerCrisisAlert,
        dismissAlert,
        activeAlerts,
      }}
    >
      {children}

      <AlertDialog open={!!currentAlert} onOpenChange={() => setCurrentAlert(null)}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600 dark:text-red-400 flex items-center">
              <span className="text-2xl mr-2">🆘</span>
              You're Not Alone
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p className="text-gray-600 dark:text-gray-300">
                {currentAlert?.message}
              </p>
              
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <h4 className="font-semibold text-red-700 dark:text-red-300 mb-2">
                  Crisis Resources:
                </h4>
                <div className="space-y-3">
                  {crisisResources.map((resource, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {resource.name}
                      </span>
                      <a
                        href={`tel:${resource.phone}`}
                        className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                      >
                        {resource.phone}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Help is available 24/7. You matter and people care about you.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => currentAlert && dismissAlert(currentAlert.id)}>
              I'm Okay
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleGetHelp}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Get Help Now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CrisisAlertContext.Provider>
  );
}

export function useCrisisAlert() {
  const context = useContext(CrisisAlertContext);
  if (context === undefined) {
    throw new Error("useCrisisAlert must be used within a CrisisAlertProvider");
  }
  return context;
}