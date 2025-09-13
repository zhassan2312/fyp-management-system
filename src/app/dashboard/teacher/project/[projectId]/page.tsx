import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ActivityManagement } from "@/components/project/activity-management";
import { CommentSection } from "@/components/project/comment-section";
import { GradingManagement } from "@/components/project/grading-management";
import { ProjectReportExport } from "@/components/project/project-report-export";
import { CalendarIcon, Users, Clock, FileText, Target, Award } from "lucide-react";
import { format } from "date-fns";

interface TeacherProjectDetailsProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function TeacherProjectDetails({ params }: TeacherProjectDetailsProps) {
  const { projectId } = await params;
  const session = await auth();

  if (!session || session.user.role !== "TEACHER") {
    redirect("/unauthorized");
  }

  const project = await db.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { supervisorId: session.user.id },
        { coSupervisorId: session.user.id }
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

  if (!project) {
    redirect("/dashboard/teacher");
  }

  const statusColors = {
    PENDING_SUPERVISOR_APPROVAL: "bg-yellow-100 text-yellow-800",
    PENDING_ADMIN_APPROVAL: "bg-blue-100 text-blue-800",
    APPROVED: "bg-green-100 text-green-800",
    IN_PROGRESS: "bg-purple-100 text-purple-800",
    COMPLETED: "bg-gray-100 text-gray-800",
    ARCHIVED: "bg-gray-100 text-gray-800",
    REJECTED: "bg-red-100 text-red-800",
  };

  const statusLabels = {
    PENDING_SUPERVISOR_APPROVAL: "Pending Supervisor Approval",
    PENDING_ADMIN_APPROVAL: "Pending Admin Approval",
    APPROVED: "Approved",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    ARCHIVED: "Archived",
    REJECTED: "Rejected",
  };

  const completedActivities = project.activities.filter(a => a.status === "COMPLETED").length;
  const totalActivities = project.activities.length;
  const progressPercentage = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Project Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
            <p className="text-lg text-muted-foreground">Project Supervision Dashboard</p>
          </div>
          <div className="flex items-center space-x-4">
            <ProjectReportExport 
              projectId={project.id} 
              projectTitle={project.title}
              variant="minimal"
            />
            <Button asChild>
              <Link href={`/dashboard/teacher/project/${project.id}/activities`}>
                <FileText className="h-4 w-4 mr-2" />
                Manage Activities
              </Link>
            </Button>
            <Badge className={statusColors[project.status]}>
              {statusLabels[project.status]}
            </Badge>
          </div>
        </div>
      </div>

      {/* Project Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.members.length + 1}</div>
            <p className="text-xs text-muted-foreground">
              Including creator
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activities</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalActivities}</div>
            <p className="text-xs text-muted-foreground">
              {completedActivities} completed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progressPercentage}%</div>
            <p className="text-xs text-muted-foreground">
              Overall completion
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Created</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{format(project.createdAt, "MMM d")}</div>
            <p className="text-xs text-muted-foreground">
              {format(project.createdAt, "yyyy")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="grading">Grading</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{project.description}</p>
                </div>
                {project.sdgNumber && (
                  <div>
                    <h4 className="font-semibold mb-2">SDG Focus</h4>
                    <Badge variant="outline">SDG {project.sdgNumber}</Badge>
                  </div>
                )}
                {project.kpis && (
                  <div>
                    <h4 className="font-semibold mb-2">Key Performance Indicators</h4>
                    <p className="text-sm text-muted-foreground">{project.kpis}</p>
                  </div>
                )}
                {project.deliverables && (
                  <div>
                    <h4 className="font-semibold mb-2">Expected Deliverables</h4>
                    <p className="text-sm text-muted-foreground">{project.deliverables}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Supervision Team</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Primary Supervisor</h4>
                  {project.supervisor ? (
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span className="text-sm">
                        {project.supervisor.profile?.firstName} {project.supervisor.profile?.lastName}
                      </span>
                      {project.supervisor.id === session.user.id && (
                        <Badge variant="secondary" className="text-xs">You</Badge>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No supervisor assigned</p>
                  )}
                </div>
                {project.coSupervisor && (
                  <div>
                    <h4 className="font-semibold mb-2">Co-Supervisor</h4>
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span className="text-sm">
                        {project.coSupervisor.profile?.firstName} {project.coSupervisor.profile?.lastName}
                      </span>
                      {project.coSupervisor.id === session.user.id && (
                        <Badge variant="secondary" className="text-xs">You</Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activities">
          <ActivityManagement
            projectId={project.id}
            activities={project.activities}
            userRole={session.user.role}
            userId={session.user.id}
          />
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>
                Project creator and team members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Project Creator */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {project.creator.profile?.firstName} {project.creator.profile?.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {project.creator.email}
                      </p>
                    </div>
                  </div>
                  <Badge>Project Creator</Badge>
                </div>

                {/* Team Members */}
                {project.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {member.profile?.firstName} {member.profile?.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">Team Member</Badge>
                  </div>
                ))}

                {project.members.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>No additional team members yet.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grading" className="space-y-4">
          <GradingManagement
            projectId={project.id}
            currentGrades={{
              titleDefenseGrade: project.titleDefenseGrade || undefined,
              midDefenseGrade: project.midDefenseGrade || undefined,
              finalDefenseGrade: project.finalDefenseGrade || undefined,
              practicalGrade: project.practicalGrade || undefined,
            }}
            userRole={session.user.role}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
