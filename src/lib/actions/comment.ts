"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { revalidatePath } from "next/cache";
import { createNotification } from "./notifications";

export interface CreateCommentData {
  activityId: string;
  content: string;
}

export async function createComment(data: CreateCommentData) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
    // Check if user has access to the activity
    const activity = await db.activity.findFirst({
      where: {
        id: data.activityId,
        project: {
          OR: [
            { creatorId: session.user.id },
            { supervisorId: session.user.id },
            { coSupervisorId: session.user.id },
            { members: { some: { id: session.user.id } } }
          ]
        }
      },
      include: {
        project: {
          include: {
            members: true,
            creator: true,
            supervisor: true,
            coSupervisor: true
          }
        }
      }
    });

    if (!activity) {
      throw new Error("Activity not found or unauthorized");
    }

    const comment = await db.comment.create({
      data: {
        content: data.content,
        activityId: data.activityId,
        authorId: session.user.id,
      },
      include: {
        author: {
          include: {
            profile: true
          }
        }
      }
    });

    // Notify all project members about new comment
    const allMembers = [
      activity.project.creator,
      activity.project.supervisor,
      activity.project.coSupervisor,
      ...activity.project.members
    ].filter((member): member is NonNullable<typeof member> => 
      member !== null && member.id !== session.user.id
    );

    for (const member of allMembers) {
      await createNotification({
        userId: member.id,
        title: "New Comment",
        message: `New comment added to activity "${activity.title}"`,
        type: "COMMENT_CREATED",
        link: `/dashboard/${member.role.toLowerCase()}/project/${activity.projectId}`,
      });
    }

    revalidatePath(`/dashboard/student/project/${activity.projectId}`);
    revalidatePath(`/dashboard/teacher/project/${activity.projectId}`);
    
    return { success: true, comment };
  } catch (error) {
    console.error("Error creating comment:", error);
    throw new Error("Failed to create comment");
  }
}

export async function getActivityComments(activityId: string) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
    // Check if user has access to the activity
    const activity = await db.activity.findFirst({
      where: {
        id: activityId,
        project: {
          OR: [
            { creatorId: session.user.id },
            { supervisorId: session.user.id },
            { coSupervisorId: session.user.id },
            { members: { some: { id: session.user.id } } }
          ]
        }
      }
    });

    if (!activity) {
      throw new Error("Activity not found or unauthorized");
    }

    const comments = await db.comment.findMany({
      where: { activityId },
      include: {
        author: {
          include: {
            profile: true
          }
        }
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    return comments;
  } catch (error) {
    console.error("Error fetching activity comments:", error);
    throw new Error("Failed to fetch activity comments");
  }
}

export async function deleteComment(commentId: string) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
    const comment = await db.comment.findFirst({
      where: {
        id: commentId,
        OR: [
          { authorId: session.user.id },
          // Allow supervisors to delete comments
          { 
            activity: {
              project: { 
                OR: [
                  { supervisorId: session.user.id },
                  { coSupervisorId: session.user.id }
                ]
              }
            }
          }
        ]
      },
      include: {
        activity: true
      }
    });

    if (!comment) {
      throw new Error("Comment not found or unauthorized");
    }

    await db.comment.delete({
      where: { id: commentId }
    });

    revalidatePath(`/dashboard/student/project/${comment.activity.projectId}`);
    revalidatePath(`/dashboard/teacher/project/${comment.activity.projectId}`);
    
    return { success: true };
  } catch (error) {
    console.error("Error deleting comment:", error);
    throw new Error("Failed to delete comment");
  }
}
