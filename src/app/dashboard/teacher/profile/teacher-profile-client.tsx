"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow, format } from "date-fns";
import { User, Calendar, GraduationCap, BookOpen, MapPin, Phone, Mail, Save, Users } from "lucide-react";

interface TeacherData {
  id: string;
  email: string;
  role: string;
  createdAt: Date;
  profile: {
    id: string;
    firstName: string;
    lastName: string;
    regNumber: string | null;
    department: string | null;
    phone: string | null;
    address: string | null;
  } | null;
  supervisedProjects: Array<{
    id: string;
    title: string;
    description: string | null;
    status: string;
    createdAt: Date;
  }>;
  coSupervisedProjects: Array<{
    id: string;
    title: string;
    description: string | null;
    status: string;
    createdAt: Date;
  }>;
  createdActivities: Array<{
    id: string;
    title: string;
    description: string | null;
    type: string;
    createdAt: Date;
  }>;
}

interface TeacherProfileClientProps {
  user: TeacherData;
}

export function TeacherProfileClient({ user }: TeacherProfileClientProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user.profile?.firstName || "",
    lastName: user.profile?.lastName || "",
    regNumber: user.profile?.regNumber || "",
    department: user.profile?.department || "",
    phone: user.profile?.phone || "",
    address: user.profile?.address || "",
  });

  const handleSave = async () => {
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsEditing(false);
        window.location.reload();
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const getUserDisplayName = () => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    return user.email;
  };

  const getUserInitials = () => {
    const displayName = getUserDisplayName();
    return displayName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const allSupervisedProjects = [
    ...user.supervisedProjects.map(p => ({ ...p, role: "Supervisor" })),
    ...user.coSupervisedProjects.map(p => ({ ...p, role: "Co-Supervisor" }))
  ];

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your academic information and view your supervision activities
          </p>
        </div>
        <Button
          variant={isEditing ? "default" : "outline"}
          onClick={isEditing ? handleSave : () => setIsEditing(true)}
        >
          {isEditing ? (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          ) : (
            <>
              <User className="h-4 w-4 mr-2" />
              Edit Profile
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Academic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4 mb-6">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-2xl font-bold">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-bold">{getUserDisplayName()}</h2>
                  <p className="text-muted-foreground">{user.email}</p>
                  <Badge variant="secondary" className="mt-1">
                    {user.role}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  {isEditing ? (
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm p-2 border rounded">{user.profile?.firstName || "Not set"}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  {isEditing ? (
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm p-2 border rounded">{user.profile?.lastName || "Not set"}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="regNumber">Employee ID</Label>
                  {isEditing ? (
                    <Input
                      id="regNumber"
                      value={formData.regNumber}
                      onChange={(e) => setFormData({ ...formData, regNumber: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm p-2 border rounded">{user.profile?.regNumber || "Not set"}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  {isEditing ? (
                    <Input
                      id="department"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm p-2 border rounded">{user.profile?.department || "Not set"}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  ) : (
                    <p className="text-sm p-2 border rounded">{user.profile?.phone || "Not set"}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Office Address / Bio</Label>
                {isEditing ? (
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                  />
                ) : (
                  <p className="text-sm p-2 border rounded min-h-[3rem]">{user.profile?.address || "Not set"}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Supervised Projects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Supervised Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              {allSupervisedProjects.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No supervised projects yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {allSupervisedProjects.map((project) => (
                    <Card key={project.id} className="border-l-4 border-l-green-500">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold">{project.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {project.description || "No description"}
                            </p>
                            <div className="flex items-center gap-4 mt-2">
                              <Badge variant="outline">{project.status}</Badge>
                              <Badge variant="secondary">{(project as any).role}</Badge>
                              <span className="text-xs text-muted-foreground">
                                Created {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Supervision Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Supervised</span>
                <span className="font-semibold">{allSupervisedProjects.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">As Supervisor</span>
                <span className="font-semibold">{user.supervisedProjects.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">As Co-Supervisor</span>
                <span className="font-semibold">{user.coSupervisedProjects.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Activities Created</span>
                <span className="font-semibold">{user.createdActivities.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Account Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{user.email}</span>
              </div>
              {user.profile?.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{user.profile.phone}</span>
                </div>
              )}
              {user.profile?.address && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs">{user.profile.address}</span>
                </div>
              )}
              <div className="pt-2 text-xs text-muted-foreground">
                Faculty member since {format(new Date(user.createdAt), "MMMM yyyy")}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
            </CardHeader>
            <CardContent>
              {user.createdActivities.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activities yet</p>
              ) : (
                <div className="space-y-3">
                  {user.createdActivities.slice(0, 5).map((activity) => (
                    <div key={activity.id} className="text-sm">
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
