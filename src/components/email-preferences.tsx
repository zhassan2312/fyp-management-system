"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Mail, 
  GraduationCap, 
  MessageCircle, 
  FolderCheck, 
  Clock, 
  UserPlus, 
  Shield,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { type EmailPreferences } from "@/lib/email";

interface EmailPreferencesManagerProps {
  userRole: "STUDENT" | "TEACHER" | "ADMIN";
}

export function EmailPreferencesManager({ userRole }: EmailPreferencesManagerProps) {
  const [preferences, setPreferences] = useState<EmailPreferences>({
    grades: true,
    comments: true,
    projectUpdates: true,
    deadlines: true,
    invitations: true,
    announcements: true,
    systemAlerts: true,
    adminNotifications: false,
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch current preferences
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await fetch('/api/profile/email-preferences');
        if (response.ok) {
          const data = await response.json();
          setPreferences(data);
        }
      } catch (error) {
        console.error('Error fetching preferences:', error);
        toast.error('Failed to load email preferences');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const handlePreferenceChange = (key: keyof EmailPreferences, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const savePreferences = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/profile/email-preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      });

      if (response.ok) {
        toast.success('Email preferences saved successfully');
      } else {
        throw new Error('Failed to save preferences');
      }
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save email preferences');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-6 bg-gray-200 rounded w-12"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const preferenceItems = [
    {
      key: 'grades' as keyof EmailPreferences,
      title: 'Grade Notifications',
      description: 'Receive emails when grades are assigned to your activities',
      icon: GraduationCap,
      color: 'text-blue-600',
      available: userRole === 'STUDENT'
    },
    {
      key: 'comments' as keyof EmailPreferences,
      title: 'Comment Notifications',
      description: 'Get notified when someone comments on activities you\'re involved with',
      icon: MessageCircle,
      color: 'text-green-600',
      available: true
    },
    {
      key: 'projectUpdates' as keyof EmailPreferences,
      title: 'Project Updates',
      description: 'Receive notifications about project status changes and important updates',
      icon: FolderCheck,
      color: 'text-purple-600',
      available: true
    },
    {
      key: 'deadlines' as keyof EmailPreferences,
      title: 'Deadline Reminders',
      description: 'Get reminded about upcoming activity deadlines',
      icon: Clock,
      color: 'text-orange-600',
      available: true
    },
    {
      key: 'invitations' as keyof EmailPreferences,
      title: 'Project Invitations',
      description: 'Receive emails when you\'re invited to join projects',
      icon: UserPlus,
      color: 'text-indigo-600',
      available: true
    },
    {
      key: 'announcements' as keyof EmailPreferences,
      title: 'Announcements',
      description: 'Receive general announcements and important updates from the system',
      icon: Mail,
      color: 'text-yellow-600',
      available: true
    },
    {
      key: 'systemAlerts' as keyof EmailPreferences,
      title: 'System Alerts',
      description: 'Get notified about system maintenance, security updates, and technical alerts',
      icon: AlertCircle,
      color: 'text-red-600',
      available: true
    },
    {
      key: 'adminNotifications' as keyof EmailPreferences,
      title: 'Admin Notifications',
      description: 'Receive system-wide notifications and alerts (Admin only)',
      icon: Shield,
      color: 'text-red-600',
      available: userRole === 'ADMIN'
    },
  ];

  const availableItems = preferenceItems.filter(item => item.available);
  const enabledCount = availableItems.filter(item => preferences[item.key]).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Notifications
            </CardTitle>
            <CardDescription>
              Manage your email notification preferences
            </CardDescription>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            {enabledCount} of {availableItems.length} enabled
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-4">
          {availableItems.map((item, index) => {
            const Icon = item.icon;
            const isEnabled = preferences[item.key];
            
            return (
              <div key={item.key}>
                <div className="flex items-center justify-between space-x-4">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-md bg-gray-50 ${item.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <Label 
                          htmlFor={item.key} 
                          className="font-medium text-sm cursor-pointer"
                        >
                          {item.title}
                        </Label>
                        {isEnabled && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id={item.key}
                    checked={isEnabled}
                    onCheckedChange={(checked: boolean) => handlePreferenceChange(item.key, checked)}
                    disabled={isSaving}
                  />
                </div>
                {index < availableItems.length - 1 && <Separator className="mt-4" />}
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              Changes are saved automatically
            </div>
            <Button 
              onClick={savePreferences} 
              disabled={isSaving}
              size="sm"
            >
              {isSaving ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        </div>

        {userRole === 'ADMIN' && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 text-blue-800 font-medium mb-2">
              <Shield className="h-4 w-4" />
              Admin Features
            </div>
            <p className="text-xs text-blue-700">
              As an admin, you have access to additional notification types and can manage system-wide email settings.
              Admin notifications include new user registrations, system alerts, and security notifications.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
