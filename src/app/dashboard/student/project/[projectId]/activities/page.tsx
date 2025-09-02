import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { ActivitiesPageClient } from "./activities-client";

interface ActivitiesPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ActivitiesPage({ params }: ActivitiesPageProps) {
  const { projectId } = await params;
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Check if user has access to this project
  const project = await db.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { creatorId: session.user.id },
        { supervisorId: session.user.id },
        { coSupervisorId: session.user.id },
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
      }
    }
  });

  if (!project) {
    redirect("/dashboard");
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
    <ActivitiesPageClient 
      project={project}
      activities={activities}
      currentUser={session.user}
    />
  );
}
