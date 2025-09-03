import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { ActivityDetailClient } from "./activity-detail-client";

interface ActivityPageProps {
  params: Promise<{
    activityId: string;
  }>;
}

export default async function ActivityPage({ params }: ActivityPageProps) {
  const { activityId } = await params;
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Fetch activity with all necessary relations
  const activity = await db.activity.findUnique({
    where: {
      id: activityId,
    },
    include: {
      creator: {
        include: {
          profile: true,
        },
      },
      project: {
        include: {
          creator: {
            include: {
              profile: true,
            },
          },
          supervisor: {
            include: {
              profile: true,
            },
          },
          coSupervisor: {
            include: {
              profile: true,
            },
          },
          members: {
            include: {
              profile: true,
            },
          },
        },
      },
      comments: {
        include: {
          author: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!activity) {
    redirect("/dashboard");
  }

  // Check if user has access to this activity
  const hasAccess = 
    session.user.role === "ADMIN" ||
    activity.creatorId === session.user.id ||
    activity.project.supervisorId === session.user.id ||
    activity.project.coSupervisorId === session.user.id ||
    activity.project.members.some(member => member.id === session.user.id);

  if (!hasAccess) {
    redirect("/unauthorized");
  }

  return (
    <ActivityDetailClient
      activity={{
        ...activity,
        type: activity.type as "PROGRESS_UPDATE" | "GRADED_ASSIGNMENT",
        creator: {
          id: activity.creator.id,
          email: activity.creator.email ?? "",
          profile: activity.creator.profile,
        },
        project: {
          id: activity.project.id,
          title: activity.project.title,
          creator: {
            id: activity.project.creator.id,
            email: activity.project.creator.email ?? "",
            profile: activity.project.creator.profile,
          },
          supervisor: activity.project.supervisor ? {
            id: activity.project.supervisor.id,
            email: activity.project.supervisor.email ?? "",
            profile: activity.project.supervisor.profile,
          } : null,
          coSupervisor: activity.project.coSupervisor ? {
            id: activity.project.coSupervisor.id,
            email: activity.project.coSupervisor.email ?? "",
            profile: activity.project.coSupervisor.profile,
          } : null,
          members: activity.project.members.map(member => ({
            id: member.id,
            email: member.email ?? "",
            profile: member.profile,
          })),
        },
        comments: activity.comments.map(comment => ({
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt,
          author: {
            id: comment.author.id,
            email: comment.author.email ?? "",
            profile: comment.author.profile,
          },
        })),
      }}
      currentUser={{
        id: session.user.id,
        role: session.user.role as "STUDENT" | "TEACHER" | "ADMIN",
        email: session.user.email ?? "",
      }}
    />
  );
}
