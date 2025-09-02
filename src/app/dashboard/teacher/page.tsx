import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import { getTeacherInvitations, getTeacherProjects, getTeacherStats } from "@/lib/actions/teacher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Mail, FolderOpen, CheckCircle, AlertTriangle, User } from "lucide-react";
import { InvitationsManagement } from "@/components/teacher/invitations-management";
import { ProjectsOverview } from "@/components/teacher/projects-overview";
import Link from "next/link";

export default async function TeacherDashboard() {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    redirect("/unauthorized");
  }

  // Fetch all data in parallel for better performance
  const [invitations, projects, stats] = await Promise.all([
    getTeacherInvitations(),
    getTeacherProjects(),
    getTeacherStats()
  ]);

  // Transform data for components
  const formattedInvitations = invitations.map(invite => ({
    ...invite,
    createdAt: new Date(invite.createdAt)
  }));

  const formattedProjects = projects.map(project => ({
    ...project,
    createdAt: new Date(project.createdAt),
    updatedAt: new Date(project.updatedAt),
    activities: project.activities.map(activity => ({
      ...activity,
      createdAt: new Date(activity.createdAt)
    }))
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-3">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
                <p className="text-gray-600">
                  Welcome back, {session.user.name} • Manage your supervisions and invitations
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <Mail className="h-4 w-4 text-orange-600" />
                <span>Pending Invitations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingInvitations}</div>
              <p className="text-xs text-gray-500">
                Require your response
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <FolderOpen className="h-4 w-4 text-blue-600" />
                <span>Active Projects</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeProjects}</div>
              <p className="text-xs text-gray-500">
                Currently supervising
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Completed</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completedProjects}</div>
              <p className="text-xs text-gray-500">
                Successfully finished
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-purple-600" />
                <span>Available Slots</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.availableSlots}</div>
              <p className="text-xs text-gray-500">
                Out of 5 maximum
              </p>
              {stats.availableSlots === 0 && (
                <Badge variant="destructive" className="mt-1 text-xs">
                  At Capacity
                </Badge>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center space-x-2">
                <User className="h-5 w-5 text-blue-600" />
                <span>My Profile</span>
              </CardTitle>
              <CardDescription>
                View and update your academic profile information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/dashboard/teacher/profile">
                  <User className="h-4 w-4 mr-2" />
                  View Profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="invitations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="invitations" className="flex items-center space-x-2">
              <Mail className="h-4 w-4" />
              <span>Invitations</span>
              {stats.pendingInvitations > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {stats.pendingInvitations}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center space-x-2">
              <FolderOpen className="h-4 w-4" />
              <span>My Projects</span>
              {stats.activeProjects > 0 && (
                <Badge variant="default" className="ml-1">
                  {stats.activeProjects}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invitations" className="space-y-6">
            <InvitationsManagement invitations={formattedInvitations} />
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <ProjectsOverview 
              projects={formattedProjects} 
              currentUserId={session.user.id}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
