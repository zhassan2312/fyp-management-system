import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import { getStudentProject } from "@/lib/actions/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TeamInvitations } from "@/components/team-invitations";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function StudentDashboard() {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    redirect("/unauthorized");
  }

  const project = await getStudentProject();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="text-gray-600">Welcome back, {session.user.name}!</p>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {project ? (
          // Student has a project
          <div className="space-y-6">
            {/* Project Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">{project.title}</CardTitle>
                    <CardDescription className="mt-2">
                      <Badge 
                        variant={
                          project.status === "APPROVED" ? "default" :
                          project.status === "PENDING_SUPERVISOR_APPROVAL" ? "secondary" :
                          project.status === "IN_PROGRESS" ? "default" :
                          project.status === "COMPLETED" ? "outline" : "destructive"
                        }
                      >
                        {project.status.replace(/_/g, " ")}
                      </Badge>
                    </CardDescription>
                  </div>
                  {project.image && (
                    <img 
                      src={project.image} 
                      alt={project.title}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4">{project.description}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Supervisor Info */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Supervisor</h4>
                    {project.supervisor ? (
                      <p className="text-sm text-gray-600">
                        {project.supervisor.profile?.firstName} {project.supervisor.profile?.lastName}
                      </p>
                    ) : (
                      <p className="text-sm text-yellow-600">Pending approval</p>
                    )}
                  </div>

                  {/* Co-Supervisor Info */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Co-Supervisor</h4>
                    {project.coSupervisor ? (
                      <p className="text-sm text-gray-600">
                        {project.coSupervisor.profile?.firstName} {project.coSupervisor.profile?.lastName}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500">Not assigned</p>
                    )}
                  </div>

                  {/* Team Size */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Team Members</h4>
                    <p className="text-sm text-gray-600">{project._count.members} members</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Recent Activities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{project._count.activities}</div>
                  <p className="text-xs text-gray-500">Total activities</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Team Members</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{project._count.members}</div>
                  <p className="text-xs text-gray-500">Including you</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Project Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {project.status === "COMPLETED" ? "Done" : "Active"}
                  </div>
                  <p className="text-xs text-gray-500">Current state</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg">My Profile</CardTitle>
                  <CardDescription>
                    View and edit your profile information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/dashboard/student/profile">
                      View Profile
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg">Project Details</CardTitle>
                  <CardDescription>
                    View and edit project information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href={`/dashboard/student/project/${project.id}`}>
                      View Project
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg">Team Management</CardTitle>
                  <CardDescription>
                    Manage team members and invitations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/dashboard/student/project/${project.id}/team`}>
                      Manage Team
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg">Activities</CardTitle>
                  <CardDescription>
                    Track project progress and tasks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/dashboard/student/project/${project.id}/activities`}>
                      View Activities
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Team Invitations */}
            <TeamInvitations />
          </div>
        ) : (
          // Student doesn't have a project
          <div className="space-y-6">
            {/* Quick Actions for students without projects */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">My Profile</CardTitle>
                  <CardDescription>
                    Complete your profile information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/dashboard/student/profile">
                      View Profile
                    </Link>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">Create Project</CardTitle>
                  <CardDescription>
                    Start your Final Year Project
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href="/dashboard/student/project/create">
                      Create Project
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Team Invitations */}
            <TeamInvitations />
            
            <div className="text-center py-12">
              <Card className="max-w-md mx-auto">
                <CardHeader>
                  <CardTitle>No Project Yet</CardTitle>
                  <CardDescription>
                    You haven't created a project yet. Start by creating your Final Year Project.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm text-gray-600">
                    <p>To create a project, you'll need to:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Provide project title and description</li>
                      <li>Select a supervisor</li>
                      <li>Optionally select a co-supervisor</li>
                      <li>Upload a project image (optional)</li>
                    </ul>
                  </div>
                  <Button asChild className="w-full">
                    <Link href="/dashboard/student/project/create">
                      Create New Project
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
