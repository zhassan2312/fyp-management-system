import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import { getAllUsers, getAllProjects } from "@/lib/actions/admin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, FolderOpen, BarChart3, Shield, User, Activity } from "lucide-react";
import { UserManagement } from "@/components/admin/user-management";
import { ProjectManagement } from "@/components/admin/project-management";
import Link from "next/link";

export default async function AdminDashboard() {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const [users, projects] = await Promise.all([
    getAllUsers(),
    getAllProjects(),
  ]);

  // Transform users data to match expected interface
  const transformedUsers = users.map(user => ({
    id: user.id,
    name: user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    profile: user.profile ? {
      studentId: user.profile.regNumber,
      employeeId: user.profile.regNumber,
      department: user.profile.department,
    } : null,
    createdAt: user.createdAt,
  }));

  // Transform projects data to match expected interface  
  const transformedProjects = projects.map(project => ({
    id: project.id,
    title: project.title,
    description: project.description,
    status: project.status,
    submissionDate: null, // Field doesn't exist in current schema
    gradeA: null, // Field doesn't exist in current schema 
    gradeB: null, // Field doesn't exist in current schema
    finalGrade: null, // Field doesn't exist in current schema
    student: {
      id: project.creator.id,
      name: project.creator.profile ? `${project.creator.profile.firstName} ${project.creator.profile.lastName}` : project.creator.email,
      email: project.creator.email,
      profile: project.creator.profile ? {
        studentId: project.creator.profile.regNumber,
      } : null,
    },
    supervisor: project.supervisor ? {
      id: project.supervisor.id,
      name: project.supervisor.profile ? `${project.supervisor.profile.firstName} ${project.supervisor.profile.lastName}` : project.supervisor.email,
      email: project.supervisor.email,
    } : null,
    teamMembers: project.members.map(member => ({
      id: member.id,
      name: member.profile ? `${member.profile.firstName} ${member.profile.lastName}` : member.email,
      profile: member.profile ? {
        studentId: member.profile.regNumber,
      } : null,
    })),
    createdAt: project.createdAt,
  }));

  const stats = {
    totalUsers: transformedUsers.length,
    activeUsers: transformedUsers.filter(u => u.isActive).length,
    totalProjects: transformedProjects.length,
    activeProjects: transformedProjects.filter(p => p.status === "IN_PROGRESS").length,
    pendingApprovals: transformedProjects.filter(p => p.status === "PENDING_SUPERVISOR_APPROVAL").length,
    completedProjects: transformedProjects.filter(p => p.status === "COMPLETED").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600">
                  Manage users and projects • {session.user.isSuperAdmin ? "Super Admin" : "Admin"}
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
                <Users className="h-4 w-4 text-blue-600" />
                <span>Total Users</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-gray-500">
                {stats.activeUsers} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <FolderOpen className="h-4 w-4 text-green-600" />
                <span>Total Projects</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProjects}</div>
              <p className="text-xs text-gray-500">
                {stats.activeProjects} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <BarChart3 className="h-4 w-4 text-yellow-600" />
                <span>Pending Approvals</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
              <p className="text-xs text-gray-500">
                Require attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center space-x-2">
                <Shield className="h-4 w-4 text-purple-600" />
                <span>Completed</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completedProjects}</div>
              <p className="text-xs text-gray-500">
                Projects finished
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center space-x-2">
                <User className="h-5 w-5 text-blue-600" />
                <span>User Profiles</span>
              </CardTitle>
              <CardDescription>
                View and manage all student and teacher profiles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/dashboard/admin/profiles">
                  <User className="h-4 w-4 mr-2" />
                  View All Profiles
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span>Activity Management</span>
              </CardTitle>
              <CardDescription>
                Create and manage gradable activities for projects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Create activities in the Project Management tab or view individual project details.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center space-x-2">
                <FolderOpen className="h-5 w-5 text-purple-600" />
                <span>Project Details</span>
              </CardTitle>
              <CardDescription>
                View detailed project information and activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Click on any project in the Project Management tab to view details.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="users" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>User Management</span>
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center space-x-2">
              <FolderOpen className="h-4 w-4" />
              <span>Project Management</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-6">
            <UserManagement 
              users={transformedUsers} 
              currentUser={session.user} 
            />
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <ProjectManagement 
              projects={transformedProjects} 
              currentUser={session.user} 
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
