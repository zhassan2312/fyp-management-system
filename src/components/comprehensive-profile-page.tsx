"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  Edit,
  Save,
  X,
  GraduationCap,
  BookOpen,
  Users,
  Activity,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  Linkedin,
  Award,
  Building,
  Clock,
  FileText
} from "lucide-react";
import { toast } from "sonner";
import { StudentProfileForm } from "@/components/student/comprehensive-profile";
import { TeacherProfileForm } from "@/components/teacher/comprehensive-profile";
import { AdminProfileManagement } from "@/components/admin/profile-management";

// Student Profile interface (matching student component)
interface StudentProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  regNumber?: string;
  studentId?: string;
  personalEmail?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  religion?: string;
  
  // Academic Information
  department?: string;
  faculty?: string;
  program?: string;
  major?: string;
  semester?: number;
  year?: number;
  cgpa?: number;
  batch?: string;
  section?: string;
  advisor?: string;
  
  // Address Information
  currentAddress?: string;
  permanentAddress?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  
  // Social Links
  linkedIn?: string;
  github?: string;
  portfolio?: string;
  website?: string;
  
  // Status
  status?: string;
  joiningDate?: string;
}

// Teacher Profile interface (matching teacher component)
interface TeacherProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  regNumber?: string;
  employeeId?: string;
  personalEmail?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  
  // Academic Information
  department?: string;
  faculty?: string;
  designation?: string;
  qualification?: string;
  experience?: number;
  specialization?: string;
  researchInterests?: string;
  publications?: string;
  courses?: string;
  officeHours?: string;
  officeLocation?: string;
  
  // Address Information
  currentAddress?: string;
  permanentAddress?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  
  // Social Links
  linkedIn?: string;
  researchGate?: string;
  googleScholar?: string;
  orcid?: string;
  website?: string;
  
  // Status
  status?: string;
  joiningDate?: string;
}

// Admin User interface (matching admin component)
interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
  status: "ACTIVE" | "INACTIVE" | "PENDING" | "SUSPENDED";
  avatar?: string;
  regNumber?: string;
  employeeId?: string;
  department?: string;
  faculty?: string;
  semester?: number;
  batch?: string;
  designation?: string;
  joiningDate?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  email: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
  profile?: StudentProfile | TeacherProfile;
}

interface ProfilePageProps {
  user: User;
  allUsers?: AdminUser[]; // For admin view
}

export default function ProfilePage({ user, allUsers = [] }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);

  // Type-safe profile access based on user role
  const profile = user.profile || (user.role === "STUDENT" ? {
    id: "",
    firstName: "",
    lastName: "",
  } as StudentProfile : {
    id: "",
    firstName: "",
    lastName: "",
  } as TeacherProfile);

  const handleStudentProfileSave = async (updatedProfile: StudentProfile) => {
    setLoading(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedProfile),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      toast.error("Failed to update profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherProfileSave = async (updatedProfile: TeacherProfile) => {
    setLoading(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedProfile),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      toast.error("Failed to update profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleUserUpdate = async (userId: string, updates: Partial<AdminUser>) => {
    // Handle admin user updates
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error("Failed to update user");
      }

      toast.success("User updated successfully!");
    } catch (error) {
      toast.error("Failed to update user");
      console.error(error);
    }
  };

  const handleUserDelete = async (userId: string) => {
    // Handle admin user deletion
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete user");
      }

      toast.success("User deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete user");
      console.error(error);
    }
  };

  const handleBulkAction = async (userIds: string[], action: string) => {
    // Handle admin bulk actions
    try {
      const response = await fetch("/api/admin/users/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userIds, action }),
      });

      if (!response.ok) {
        throw new Error("Failed to perform bulk action");
      }

      toast.success(`Bulk action "${action}" completed successfully!`);
    } catch (error) {
      toast.error("Failed to perform bulk action");
      console.error(error);
    }
  };

  const refreshUsers = async () => {
    // Handle admin user refresh
    window.location.reload();
  };

  const getProfileCompleteness = () => {
    const requiredFields = [
      "firstName", "lastName", "personalEmail", "phone", "dateOfBirth", 
      "gender", "department", "currentAddress"
    ];
    
    const roleSpecificFields = user.role === "STUDENT" 
      ? ["regNumber", "semester", "batch", "program"]
      : user.role === "TEACHER" 
      ? ["employeeId", "designation", "qualification", "specialization"]
      : [];

    const allRequiredFields = [...requiredFields, ...roleSpecificFields];
    const completedFields = allRequiredFields.filter(field => {
      const value = (profile as any)[field];
      return value && String(value).trim() !== "";
    });

    return Math.round((completedFields.length / allRequiredFields.length) * 100);
  };

  const completeness = getProfileCompleteness();

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {user.role === "ADMIN" ? "Admin Dashboard" : "My Profile"}
          </h1>
          <p className="text-muted-foreground">
            {user.role === "ADMIN" 
              ? "Manage users and system settings" 
              : "Manage your profile information and preferences"
            }
          </p>
        </div>
        
        {user.role !== "ADMIN" && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Profile Completeness</p>
              <div className="flex items-center gap-2">
                <div className="w-20 h-2 bg-muted rounded-full">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      completeness >= 80 ? "bg-green-500" : 
                      completeness >= 60 ? "bg-yellow-500" : "bg-red-500"
                    }`}
                    style={{ width: `${completeness}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{completeness}%</span>
              </div>
            </div>
            <Avatar className="h-12 w-12">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback>
                {profile.firstName?.charAt(0)}{profile.lastName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>

      {/* Content */}
      {user.role === "ADMIN" ? (
        <AdminProfileManagement 
          users={allUsers}
          onRefresh={refreshUsers}
          onUserUpdate={handleUserUpdate}
          onUserDelete={handleUserDelete}
          onBulkAction={handleBulkAction}
        />
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="academic" className="flex items-center gap-2">
              {user.role === "STUDENT" ? (
                <GraduationCap className="h-4 w-4" />
              ) : (
                <BookOpen className="h-4 w-4" />
              )}
              {user.role === "STUDENT" ? "Academic" : "Teaching"}
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Preferences
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            {user.role === "STUDENT" ? (
              <StudentProfileForm
                profile={profile as StudentProfile}
                isEditing={isEditing}
                onSave={handleStudentProfileSave}
                onCancel={handleCancel}
                onEdit={handleEdit}
              />
            ) : (
              <TeacherProfileForm
                profile={profile as TeacherProfile}
                isEditing={isEditing}
                onSave={handleTeacherProfileSave}
                onCancel={handleCancel}
                onEdit={handleEdit}
              />
            )}
          </TabsContent>

          <TabsContent value="academic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {user.role === "STUDENT" ? (
                    <>
                      <GraduationCap className="h-5 w-5" />
                      Academic Progress
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-5 w-5" />
                      Teaching Portfolio
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  {user.role === "STUDENT" 
                    ? "Academic progress, grades, and course information will be displayed here."
                    : "Teaching assignments, research projects, and academic contributions will be displayed here."
                  }
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Account Preferences
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Notification settings, privacy preferences, and account security options will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Your recent activity, login history, and system interactions will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
