"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FolderOpen, User, Users, Calendar, ArrowRight, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  creator: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  };
  members: Array<{
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  }>;
  supervisor: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
  coSupervisor: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
  activities: Array<{
    id: string;
    title: string;
    status: string;
    createdAt: Date;
  }>;
}

interface ProjectsOverviewProps {
  projects: Project[];
  currentUserId: string;
}

export function ProjectsOverview({ projects, currentUserId }: ProjectsOverviewProps) {
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "bg-green-100 text-green-800";
      case "IN_PROGRESS": return "bg-blue-100 text-blue-800";
      case "PENDING_SUPERVISOR_APPROVAL": return "bg-yellow-100 text-yellow-800";
      case "PENDING_ADMIN_APPROVAL": return "bg-orange-100 text-orange-800";
      case "APPROVED": return "bg-purple-100 text-purple-800";
      case "REJECTED": return "bg-red-100 text-red-800";
      case "ARCHIVED": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.split("_").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(" ");
  };

  const getRole = (project: Project) => {
    if (project.supervisor?.id === currentUserId) return "Supervisor";
    if (project.coSupervisor?.id === currentUserId) return "Co-Supervisor";
    return "Unknown";
  };

  const getMemberNames = (members: Project["members"]) => {
    if (members.length === 0) return "No team members";
    return members.map(member => 
      member.profile ? `${member.profile.firstName} ${member.profile.lastName}` : "Unknown"
    ).join(", ");
  };

  const getCreatorName = (creator: Project["creator"]) => {
    return creator.profile 
      ? `${creator.profile.firstName} ${creator.profile.lastName}`
      : "Unknown";
  };

  const getRecentActivities = (activities: Project["activities"]) => {
    return activities.slice(0, 2);
  };

  // Separate active and completed projects
  const activeProjects = projects.filter(p => 
    ["IN_PROGRESS", "PENDING_ADMIN_APPROVAL", "APPROVED"].includes(p.status)
  );
  const completedProjects = projects.filter(p => p.status === "COMPLETED");
  const archivedProjects = projects.filter(p => p.status === "ARCHIVED");

  return (
    <div className="space-y-8">
      {/* Active Projects */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FolderOpen className="h-5 w-5 text-blue-600" />
            <span>Active Projects</span>
            <Badge variant="secondary">{activeProjects.length}</Badge>
          </CardTitle>
          <CardDescription>
            Projects you are currently supervising or co-supervising
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeProjects.length === 0 ? (
            <div className="text-center py-8">
              <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No active projects</h3>
              <p className="mt-1 text-sm text-gray-500">
                You'll see projects here when you accept supervision invitations.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {activeProjects.map((project) => (
                <div key={project.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900 mb-1">
                        {project.title}
                      </h3>
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge className={getStatusBadgeColor(project.status)}>
                          {formatStatus(project.status)}
                        </Badge>
                        <Badge variant="outline">
                          {getRole(project)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {project.description}
                  </p>
                  
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>Created by: {getCreatorName(project.creator)}</span>
                    </div>
                    
                    {project.members.length > 0 && (
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4" />
                        <span>Team: {getMemberNames(project.members)}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Last updated: {new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Recent Activities */}
                  {project.activities.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Activities</h4>
                      <div className="space-y-1">
                        {getRecentActivities(project.activities).map((activity) => (
                          <div key={activity.id} className="flex items-center space-x-2 text-xs text-gray-500">
                            <div className={`w-2 h-2 rounded-full ${
                              activity.status === "COMPLETED" ? "bg-green-400" : 
                              activity.status === "IN_PROGRESS" ? "bg-blue-400" : "bg-gray-400"
                            }`} />
                            <span className="truncate">{activity.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-end">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/teacher/project/${project.id}`}>
                        View Details
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completed Projects */}
      {completedProjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Completed Projects</span>
              <Badge variant="secondary">{completedProjects.length}</Badge>
            </CardTitle>
            <CardDescription>
              Successfully completed projects under your supervision
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completedProjects.map((project) => (
                <div key={project.id} className="border rounded-lg p-4 bg-green-50 border-green-200">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {project.title}
                    </h3>
                    <Badge className="ml-2 bg-green-100 text-green-800">
                      {getRole(project)}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1 text-xs text-gray-600">
                    <div className="flex items-center space-x-1">
                      <User className="h-3 w-3" />
                      <span>{getCreatorName(project.creator)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-3 w-3" />
                      <span>Completed: {new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex justify-end">
                    <Button asChild variant="ghost" size="sm" className="text-xs">
                      <Link href={`/dashboard/teacher/project/${project.id}`}>
                        View
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
