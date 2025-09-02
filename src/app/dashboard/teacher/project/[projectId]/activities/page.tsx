import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { TeacherActivitiesPageClient } from "./teacher-activities-client";

interface TeacherActivitiesPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function TeacherActivitiesPage({ params }: TeacherActivitiesPageProps) {
  const { projectId } = await params;
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "TEACHER") {
    redirect("/dashboard");
  }

  // Check if teacher has access to this project (as supervisor or co-supervisor)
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
      }
    }
  });

  if (!project) {
    redirect("/dashboard/teacher");
  }

  // Fetch activities for this project
  const activities = await db.activity.findMany({
    where: {
      projectId: projectId
    },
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
  });

  return (
    <TeacherActivitiesPageClient 
      project={project}
      activities={activities as any}
      currentUser={session.user}
    />
  );
}
