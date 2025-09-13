import { auth } from "@/server/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/server/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeamManagement } from "@/components/team-management";
import { ActivityManagement } from "@/components/project/activity-management";
import { GradeViewer } from "@/components/student/grade-viewer";
import { ProjectReportExport } from "@/components/project/project-report-export";
import { ArrowLeft, Calendar, User, Users, FileText, Target, Award } from "lucide-react";
import { format } from "date-fns";

interface ProjectPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    redirect("/unauthorized");
  }

  const project = await db.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { creatorId: session.user.id },
        { members: { some: { id: session.user.id } } }
      ]
    },
    include: {
      creator: {
        include: {
          profile: true
        }
      },
      supervisor: {
        include: {
          profile: true
        }
      },
      coSupervisor: {
        include: {
          profile: true
        }
      },
      members: {
        include: {
          profile: true
        }
      },
      activities: {
        include: {
          creator: {
            include: {
              profile: true
            }
          },
          comments: {
            include: {
              author: {
                include: {
                  profile: true
                }
              }
            },
            orderBy: {
              createdAt: "desc"
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      }
    }
  });

  // Check if the project exists and belongs to the student
  if (!project) {
    notFound();
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "PENDING_APPROVAL":
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "APPROVED":
        return "bg-green-100 text-green-800 border-green-200";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "COMPLETED":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "REJECTED":
        return "bg-red-100 text-red-800 border-red-200";
      case "BLOCKED":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/student">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
                <p className="text-gray-600 mt-2">Project Details and Management</p>
              </div>
              <div className="flex items-center space-x-4">
                <ProjectReportExport 
                  projectId={project.id} 
                  projectTitle={project.title}
                  variant="minimal"
                />
                <Button asChild>
                  <Link href={`/dashboard/student/project/${project.id}/activities`}>
                    <FileText className="h-4 w-4 mr-2" />
                    View Activities
                  </Link>
                </Button>
                <Badge className={getStatusColor(project.status)}>
                  {project.status.replace("_", " ")}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="grades">Grades</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Project Description */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <FileText className="h-5 w-5" />
                      <span>Project Description</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
                  </CardContent>
                </Card>

                {/* Project Image */}
                {project.image && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Image</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <img 
                        src={project.image} 
                        alt={project.title}
                        className="w-full max-w-md rounded-lg shadow-md"
                      />
                    </CardContent>
                  </Card>
                )}

                {/* Recent Activities */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activities</CardTitle>
                    <CardDescription>
                      Track your project progress and updates
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {project.activities && project.activities.length > 0 ? (
                      <div className="space-y-4">
                        {project.activities.slice(0, 5).map((activity) => (
                          <div key={activity.id} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                              <p className="text-sm text-gray-600">{activity.description}</p>
                              <div className="flex items-center justify-between mt-2">
                                <Badge className={getStatusColor(activity.status)}>
                                  {activity.status.replace("_", " ")}
                                </Badge>
                                <p className="text-xs text-gray-500">
                                  {new Date(activity.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No activities yet</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Project Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5" />
                      <span>Project Information</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Created</label>
                      <p className="text-sm text-gray-900">
                        {new Date(project.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Last Updated</label>
                      <p className="text-sm text-gray-900">
                        {new Date(project.updatedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Supervision */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>Supervision</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Supervisor */}
                    <div>
                      <label className="text-sm font-medium text-gray-500">Supervisor</label>
                      {project.supervisor ? (
                        <div className="mt-1">
                          <p className="text-sm font-medium text-gray-900">
                            {project.supervisor.profile?.firstName} {project.supervisor.profile?.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{project.supervisor.email}</p>
                          {project.supervisor.profile?.department && (
                            <p className="text-xs text-gray-500">{project.supervisor.profile.department}</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">Not assigned</p>
                      )}
                    </div>

                    {/* Co-Supervisor */}
                    <div>
                      <label className="text-sm font-medium text-gray-500">Co-Supervisor</label>
                      {project.coSupervisor ? (
                        <div className="mt-1">
                          <p className="text-sm font-medium text-gray-900">
                            {project.coSupervisor.profile?.firstName} {project.coSupervisor.profile?.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{project.coSupervisor.email}</p>
                          {project.coSupervisor.profile?.department && (
                            <p className="text-xs text-gray-500">{project.coSupervisor.profile.department}</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">Not assigned</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Team Members */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>Team Members</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {project.members && project.members.length > 0 ? (
                      <div className="space-y-3">
                        {project.members.map((member) => (
                          <div key={member.id} className="flex items-center space-x-3">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {member.profile?.firstName} {member.profile?.lastName}
                              </p>
                              <p className="text-xs text-gray-500">{member.email}</p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {member.id === project.creatorId ? "Creator" : "Member"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">Solo project</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Activities Tab */}
          <TabsContent value="activities" className="space-y-6">
            <ActivityManagement
              projectId={projectId}
              activities={project.activities || []}
              userId={session.user.id}
              userRole={session.user.role}
            />
          </TabsContent>

          {/* Team Tab */}
          <TabsContent value="team" className="space-y-6">
            <TeamManagement
              projectId={projectId}
              projectTitle={project.title}
              members={project.members || []}
              creatorId={project.creatorId}
              currentUserId={session.user.id}
              isCreator={project.creatorId === session.user.id}
            />
          </TabsContent>

          {/* Grades Tab */}
          <TabsContent value="grades" className="space-y-6">
            <GradeViewer
              projectId={projectId}
              projectTitle={project.title}
              activities={project.activities || []}
              projectGrades={{
                titleDefenseGrade: project.titleDefenseGrade,
                midDefenseGrade: project.midDefenseGrade,
                finalDefenseGrade: project.finalDefenseGrade,
                practicalGrade: project.practicalGrade,
                updatedAt: project.updatedAt.toISOString(),
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
