"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminActivityManagement } from "@/components/admin/activity-management";
import { formatDistanceToNow } from "date-fns";
import { User, Calendar, Users, Activity } from "lucide-react";

interface ProjectWithDetails {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  creator: {
    id: string;
    name: string | null;
    email: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
      studentId: string | null;
    } | null;
  };
  supervisor: {
    id: string;
    name: string | null;
    email: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
      employeeId: string | null;
    } | null;
  } | null;
  coSupervisor: {
    id: string;
    name: string | null;
    email: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
      employeeId: string | null;
    } | null;
  } | null;
  members: Array<{
    id: string;
    name: string | null;
    email: string;
    role: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
      studentId: string | null;
    } | null;
  }>;
  activities: Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    isGradable: boolean;
    createdAt: Date;
    creator: {
      id: string;
      name: string | null;
      email: string;
      profile: {
        firstName: string | null;
        lastName: string | null;
      } | null;
    };
    comments: Array<{
      id: string;
      content: string;
      createdAt: Date;
      author: {
        id: string;
        name: string | null;
        email: string;
        profile: {
          firstName: string | null;
          lastName: string | null;
        } | null;
      };
    }>;
  }>;
  _count: {
    activities: number;
    members: number;
  };
}

interface AdminProjectDetailClientProps {
  project: ProjectWithDetails;
  currentUser: {
    id: string;
    name: string | null;
    email: string;
    role: string;
  };
}

export function AdminProjectDetailClient({ project, currentUser }: AdminProjectDetailClientProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "PENDING_SUPERVISOR_APPROVAL":
        return "bg-yellow-100 text-yellow-800";
      case "PENDING_ADMIN_APPROVAL":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getActivityTypeColor = (type: string) => {
    switch (type) {
      case "GRADED":
        return "bg-purple-100 text-purple-800";
      case "UPDATE":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getUserDisplayName = (user: any) => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    return user.name || user.email;
  };

  const getUserInitials = (user: any) => {
    const displayName = getUserDisplayName(user);
    return displayName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Project Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.title}</h1>
          <p className="text-muted-foreground mt-1">Project ID: {project.id}</p>
        </div>
        <Badge className={getStatusColor(project.status)}>
          {project.status.replace(/_/g, " ")}
        </Badge>
      </div>

      {/* Project Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project._count.members}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project._count.activities}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Created</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Updated</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="manage-activities">Manage Activities</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{project.description}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Project Creator</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback>{getUserInitials(project.creator)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{getUserDisplayName(project.creator)}</p>
                    <p className="text-sm text-muted-foreground">{project.creator.email}</p>
                    {project.creator.profile?.studentId && (
                      <p className="text-sm text-muted-foreground">
                        Student ID: {project.creator.profile.studentId}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Supervisor</CardTitle>
              </CardHeader>
              <CardContent>
                {project.supervisor ? (
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>{getUserInitials(project.supervisor)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{getUserDisplayName(project.supervisor)}</p>
                      <p className="text-sm text-muted-foreground">{project.supervisor.email}</p>
                      {project.supervisor.profile?.employeeId && (
                        <p className="text-sm text-muted-foreground">
                          Employee ID: {project.supervisor.profile.employeeId}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No supervisor assigned</p>
                )}
              </CardContent>
            </Card>

            {project.coSupervisor && (
              <Card>
                <CardHeader>
                  <CardTitle>Co-Supervisor</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>{getUserInitials(project.coSupervisor)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{getUserDisplayName(project.coSupervisor)}</p>
                      <p className="text-sm text-muted-foreground">{project.coSupervisor.email}</p>
                      {project.coSupervisor.profile?.employeeId && (
                        <p className="text-sm text-muted-foreground">
                          Employee ID: {project.coSupervisor.profile.employeeId}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Members ({project._count.members})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {project.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback>{getUserInitials(member)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{getUserDisplayName(member)}</p>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                        {member.profile?.studentId && (
                          <p className="text-sm text-muted-foreground">
                            Student ID: {member.profile.studentId}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline">{member.role}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Activities ({project._count.activities})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {project.activities.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No activities found for this project.
                  </p>
                ) : (
                  project.activities.map((activity) => (
                    <div key={activity.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold">{activity.title}</h3>
                            <Badge className={getActivityTypeColor(activity.type)}>
                              {activity.type}
                            </Badge>
                            {activity.isGradable && (
                              <Badge variant="outline">Gradable</Badge>
                            )}
                          </div>
                          <p className="text-muted-foreground text-sm mb-2">
                            {activity.description}
                          </p>
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">
                                {getUserInitials(activity.creator)}
                              </AvatarFallback>
                            </Avatar>
                            <span>by {getUserDisplayName(activity.creator)}</span>
                            <span>•</span>
                            <span>
                              {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {activity.comments.length > 0 && (
                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2">
                            Recent Comments ({activity.comments.length})
                          </p>
                          <div className="space-y-2">
                            {activity.comments.slice(0, 3).map((comment) => (
                              <div key={comment.id} className="flex items-start space-x-2 text-sm">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="text-xs">
                                    {getUserInitials(comment.author)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <span className="font-medium">
                                    {getUserDisplayName(comment.author)}
                                  </span>
                                  <span className="text-muted-foreground ml-2">
                                    {comment.content}
                                  </span>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {activity.comments.length > 3 && (
                              <p className="text-xs text-muted-foreground">
                                and {activity.comments.length - 3} more comments...
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage-activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create & Manage Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Activity management coming soon...</p>
              {/* 
              <AdminActivityManagement 
                project={project}
                activities={project.activities || []}
                currentUser={currentUser}
              />
              */}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
