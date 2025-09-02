import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { AdminProjectDetailClient } from "./admin-project-detail-client";

interface AdminProjectDetailPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function AdminProjectDetailPage({ params }: AdminProjectDetailPageProps) {
  const { projectId } = await params;
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get the project with all its details
  const project = await db.project.findUnique({
    where: { id: projectId },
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
      },
      _count: {
        select: {
          activities: true,
          members: true,
        }
      }
    }
  });

  if (!project) {
    redirect("/dashboard/admin");
  }

  return (
    <AdminProjectDetailClient 
      project={project as any}
      currentUser={session.user as any}
    />
  );
}
