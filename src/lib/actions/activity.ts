"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { revalidatePath } from "next/cache";
import { createNotification } from "./notifications";

export interface CreateActivityData {
  projectId: string;
  title: string;
  description: string;
  deadline?: Date;
  attachments?: string[];
}

export async function createActivity(data: CreateActivityData) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
    // Check if user is part of the project
    const project = await db.project.findFirst({
      where: {
        id: data.projectId,
        OR: [
          { creatorId: session.user.id },
          { supervisorId: session.user.id },
          { coSupervisorId: session.user.id },
          { members: { some: { id: session.user.id } } }
        ]
      },
      include: {
        members: true,
        creator: true,
        supervisor: true,
        coSupervisor: true
      }
    });

    if (!project) {
      throw new Error("Project not found or unauthorized");
    }

    const activity = await db.activity.create({
      data: {
        title: data.title,
        description: data.description,
        deadline: data.deadline,
        attachments: data.attachments || [],
        projectId: data.projectId,
        creatorId: session.user.id,
      },
      include: {
        creator: {
          include: {
            profile: true
          }
        }
      }
    });

    // Notify all project members about new activity
    const allMembers = [
      project.creator,
      project.supervisor,
      project.coSupervisor,
      ...project.members
    ].filter((member): member is NonNullable<typeof member> => 
      member !== null && member.id !== session.user.id
    );

    for (const member of allMembers) {
      await createNotification({
        userId: member.id,
        title: "New Activity Added",
        message: `New activity "${data.title}" was added to project "${project.title}"`,
        type: "ACTIVITY_CREATED",
        link: `/dashboard/${member.role.toLowerCase()}/project/${project.id}`,
      });
    }

    revalidatePath(`/dashboard/student/project/${data.projectId}`);
    revalidatePath(`/dashboard/teacher/project/${data.projectId}`);
    
    return { success: true, activity };
  } catch (error) {
    console.error("Error creating activity:", error);
    throw new Error("Failed to create activity");
  }
}

export async function updateActivityStatus(activityId: string, status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED") {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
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

    const updatedActivity = await db.activity.update({
      where: { id: activityId },
      data: { status },
      include: {
        creator: {
          include: {
            profile: true
          }
        }
      }
    });

    // Notify project members about status change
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
        title: "Activity Status Updated",
        message: `Activity "${activity.title}" status changed to ${status.replace('_', ' ').toLowerCase()}`,
        type: "ACTIVITY_UPDATED",
        link: `/dashboard/${member.role.toLowerCase()}/project/${activity.projectId}`,
      });
    }

    revalidatePath(`/dashboard/student/project/${activity.projectId}`);
    revalidatePath(`/dashboard/teacher/project/${activity.projectId}`);
    
    return { success: true, activity: updatedActivity };
  } catch (error) {
    console.error("Error updating activity status:", error);
    throw new Error("Failed to update activity status");
  }
}

export async function getProjectActivities(projectId: string) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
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
      }
    });

    if (!project) {
      throw new Error("Project not found or unauthorized");
    }

    const activities = await db.activity.findMany({
      where: { projectId },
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

    return activities;
  } catch (error) {
    console.error("Error fetching project activities:", error);
    throw new Error("Failed to fetch project activities");
  }
}

export async function deleteActivity(activityId: string) {
  const session = await auth();
  
  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
    const activity = await db.activity.findFirst({
      where: {
        id: activityId,
        OR: [
          { creatorId: session.user.id },
          // Allow supervisors to delete activities
          { 
            project: { 
              OR: [
                { supervisorId: session.user.id },
                { coSupervisorId: session.user.id }
              ]
            }
          }
        ]
      },
      include: {
        project: true
      }
    });

    if (!activity) {
      throw new Error("Activity not found or unauthorized");
    }

    await db.activity.delete({
      where: { id: activityId }
    });

    revalidatePath(`/dashboard/student/project/${activity.projectId}`);
    revalidatePath(`/dashboard/teacher/project/${activity.projectId}`);
    
    return { success: true };
  } catch (error) {
    console.error("Error deleting activity:", error);
    throw new Error("Failed to delete activity");
  }
}
