// src/app/settings/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Checkbox } from "../components/ui/Checkbox";
import Link from "next/link";
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Moon, 
  Database, 
  Download, 
  Trash2, 
  ArrowLeft,
  Mail,
  Lock,
  Palette,
  Globe,
  HelpCircle
} from "lucide-react";

export default function SettingsPage() {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    reminders: true,
    achievements: false,
  });
  const [privacy, setPrivacy] = useState({
    dataRetention: 365,
    anonymousMode: false,
    shareData: false,
  });
  const [appearance, setAppearance] = useState({
    theme: "system",
    language: "en",
    fontSize: "medium",
  });

  useEffect(() => {
    // Check if user is in anonymous mode
    const anonymousMode = localStorage.getItem("anonymousMode");
    setIsAnonymous(anonymousMode === "true");
  }, []);

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy", icon: Shield },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "data", label: "Data Management", icon: Database },
  ];

  const handleExportData = () => {
    // Simulate data export
    const data = {
      moodEntries: [],
      journalEntries: [],
      chatSessions: [],
      exportDate: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mindfulspace-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteData = () => {
    if (confirm("Are you sure you want to delete all your data? This action cannot be undone.")) {
      // Clear all local data
      localStorage.clear();
      alert("All data has been deleted. You will be redirected to the home page.");
      window.location.href = "/";
    }
  };

  const handleLeaveAnonymousMode = () => {
    if (confirm("Are you sure you want to leave anonymous mode? You'll need to create an account to continue.")) {
      localStorage.removeItem("anonymousMode");
      localStorage.removeItem("anonymousConsent");
      window.location.href = "/signup";
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder={isAnonymous ? "Guest User" : "Your name"} />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder={isAnonymous ? "Not available in anonymous mode" : "your@email.com"} disabled={isAnonymous} />
                </div>
                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <textarea
                    id="bio"
                    className="w-full h-24 p-3 border border-border rounded-lg bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>
            </Card>

            {isAnonymous && (
              <Card className="p-6 border-primary/20 bg-primary/5">
                <div className="flex items-start space-x-4">
                  <Shield className="w-6 h-6 text-primary mt-1" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground mb-2">Anonymous Mode Active</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      You're currently using MindfulSpace anonymously. Create an account to save your data across devices.
                    </p>
                    <Button onClick={handleLeaveAnonymousMode}>
                      Create Account
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive updates and reminders via email</p>
                  </div>
                  <Checkbox
                    checked={notifications.email}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, email: checked as boolean })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">Get notifications on your device</p>
                  </div>
                  <Checkbox
                    checked={notifications.push}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, push: checked as boolean })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Daily Reminders</Label>
                    <p className="text-sm text-muted-foreground">Remind me to check in daily</p>
                  </div>
                  <Checkbox
                    checked={notifications.reminders}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, reminders: checked as boolean })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Achievement Notifications</Label>
                    <p className="text-sm text-muted-foreground">Celebrate your milestones</p>
                  </div>
                  <Checkbox
                    checked={notifications.achievements}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, achievements: checked as boolean })
                    }
                  />
                </div>
              </div>
            </Card>
          </div>
        );

      case "privacy":
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Privacy Settings</h3>
              <div className="space-y-4">
                <div>
                  <Label className="font-medium">Data Retention</Label>
                  <p className="text-sm text-muted-foreground mb-2">How long to keep your data</p>
                  <select
                    value={privacy.dataRetention}
                    onChange={(e) => setPrivacy({ ...privacy, dataRetention: parseInt(e.target.value) })}
                    className="w-full p-2 border border-border rounded-lg bg-background"
                  >
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                    <option value={365}>1 year</option>
                    <option value={1095}>3 years</option>
                    <option value={99999}>Forever</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Anonymous Mode</Label>
                    <p className="text-sm text-muted-foreground">Use the app without creating an account</p>
                  </div>
                  <Checkbox
                    checked={privacy.anonymousMode}
                    onCheckedChange={(checked) =>
                      setPrivacy({ ...privacy, anonymousMode: checked as boolean })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Share Anonymous Data</Label>
                    <p className="text-sm text-muted-foreground">Help improve the app with anonymous usage data</p>
                  </div>
                  <Checkbox
                    checked={privacy.shareData}
                    onCheckedChange={(checked) =>
                      setPrivacy({ ...privacy, shareData: checked as boolean })
                    }
                  />
                </div>
              </div>
            </Card>
          </div>
        );

      case "appearance":
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Appearance</h3>
              <div className="space-y-4">
                <div>
                  <Label className="font-medium">Theme</Label>
                  <p className="text-sm text-muted-foreground mb-2">Choose your preferred color scheme</p>
                  <select
                    value={appearance.theme}
                    onChange={(e) => setAppearance({ ...appearance, theme: e.target.value })}
                    className="w-full p-2 border border-border rounded-lg bg-background"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="system">System</option>
                  </select>
                </div>
                <div>
                  <Label className="font-medium">Language</Label>
                  <p className="text-sm text-muted-foreground mb-2">Select your preferred language</p>
                  <select
                    value={appearance.language}
                    onChange={(e) => setAppearance({ ...appearance, language: e.target.value })}
                    className="w-full p-2 border border-border rounded-lg bg-background"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                  </select>
                </div>
                <div>
                  <Label className="font-medium">Font Size</Label>
                  <p className="text-sm text-muted-foreground mb-2">Adjust text size for better readability</p>
                  <select
                    value={appearance.fontSize}
                    onChange={(e) => setAppearance({ ...appearance, fontSize: e.target.value })}
                    className="w-full p-2 border border-border rounded-lg bg-background"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>
              </div>
            </Card>
          </div>
        );

      case "data":
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Data Management</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div>
                    <h4 className="font-medium">Export Your Data</h4>
                    <p className="text-sm text-muted-foreground">Download all your journal entries, mood data, and chat history</p>
                  </div>
                  <Button onClick={handleExportData} variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-red-600">Delete All Data</h4>
                    <p className="text-sm text-muted-foreground">Permanently remove all your data from this device</p>
                  </div>
                  <Button onClick={handleDeleteData} variant="destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Storage Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Journal Entries:</span>
                  <span>12 entries</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mood Check-ins:</span>
                  <span>45 entries</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Chat Sessions:</span>
                  <span>8 sessions</span>
                </div>
                <div className="flex justify-between font-medium pt-2 border-t">
                  <span>Total Storage Used:</span>
                  <span>~2.3 MB</span>
                </div>
              </div>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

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
                <Settings className="w-6 h-6 text-primary" />
                <span className="font-semibold">Settings</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="md:w-64"
          >
            <Card className="p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </Card>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex-1"
          >
            {renderTabContent()}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
