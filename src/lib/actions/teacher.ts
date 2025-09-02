"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { revalidatePath } from "next/cache";

export async function getTeacherInvitations() {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    throw new Error("Unauthorized");
  }

  try {
    const invitations = await db.teamInvite.findMany({
      where: {
        receiverId: session.user.id,
        role: {
          in: ["SUPERVISOR", "CO_SUPERVISOR"]
        },
        status: "PENDING"
      },
      include: {
        project: {
          include: {
            creator: {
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
        },
        sender: {
          include: {
            profile: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return invitations;
  } catch (error) {
    console.error("Error fetching teacher invitations:", error);
    throw new Error("Failed to fetch invitations");
  }
}

export async function getTeacherProjects() {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    throw new Error("Unauthorized");
  }

  try {
    const projects = await db.project.findMany({
      where: {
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
        members: {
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
        activities: {
          orderBy: {
            createdAt: "desc"
          },
          take: 3
        }
      },
      orderBy: {
        updatedAt: "desc"
      }
    });

    return projects;
  } catch (error) {
    console.error("Error fetching teacher projects:", error);
    throw new Error("Failed to fetch projects");
  }
}

export async function acceptInvitation(inviteId: string) {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    throw new Error("Unauthorized");
  }

  try {
    // First, get the invitation details
    const invitation = await db.teamInvite.findUnique({
      where: { id: inviteId },
      include: {
        project: true
      }
    });

    if (!invitation) {
      throw new Error("Invitation not found");
    }

    if (invitation.receiverId !== session.user.id) {
      throw new Error("Unauthorized to accept this invitation");
    }

    if (invitation.status !== "PENDING") {
      throw new Error("Invitation already processed");
    }

    // Check current project count
    const currentProjectCount = await db.project.count({
      where: {
        OR: [
          { supervisorId: session.user.id },
          { coSupervisorId: session.user.id }
        ],
        status: {
          not: "COMPLETED"
        }
      }
    });

    if (currentProjectCount >= 5) {
      throw new Error("You have reached the maximum limit of 5 active projects");
    }

    // Use transaction to ensure data consistency
    await db.$transaction(async (tx) => {
      // Update the invitation status
      await tx.teamInvite.update({
        where: { id: inviteId },
        data: { status: "ACCEPTED" }
      });

      // Update the project with the supervisor/co-supervisor
      const updateData: any = {};
      if (invitation.role === "SUPERVISOR") {
        updateData.supervisorId = session.user.id;
        updateData.status = "PENDING_ADMIN_APPROVAL";
      } else if (invitation.role === "CO_SUPERVISOR") {
        updateData.coSupervisorId = session.user.id;
      }

      await tx.project.update({
        where: { id: invitation.projectId },
        data: updateData
      });

      // Create notification for the project creator
      await tx.notification.create({
        data: {
          userId: invitation.project.creatorId,
          title: "Invitation Accepted",
          message: `${session.user.name} has accepted your invitation to ${invitation.role.toLowerCase().replace('_', ' ')} your project "${invitation.project.title}"`,
          type: "INVITE_ACCEPTED",
          link: `/dashboard/student/project/${invitation.projectId}`
        }
      });
    });

    revalidatePath("/dashboard/teacher");
    return { success: true };
  } catch (error: any) {
    console.error("Error accepting invitation:", error);
    throw new Error(error.message || "Failed to accept invitation");
  }
}

export async function rejectInvitation(inviteId: string, reason?: string) {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    throw new Error("Unauthorized");
  }

  try {
    // First, get the invitation details
    const invitation = await db.teamInvite.findUnique({
      where: { id: inviteId },
      include: {
        project: true
      }
    });

    if (!invitation) {
      throw new Error("Invitation not found");
    }

    if (invitation.receiverId !== session.user.id) {
      throw new Error("Unauthorized to reject this invitation");
    }

    if (invitation.status !== "PENDING") {
      throw new Error("Invitation already processed");
    }

    // Use transaction to ensure data consistency
    await db.$transaction(async (tx) => {
      // Update the invitation status
      await tx.teamInvite.update({
        where: { id: inviteId },
        data: { 
          status: "REJECTED",
          message: reason
        }
      });

      // Create notification for the project creator
      await tx.notification.create({
        data: {
          userId: invitation.project.creatorId,
          title: "Invitation Declined",
          message: `${session.user.name} has declined your invitation to ${invitation.role.toLowerCase().replace('_', ' ')} your project "${invitation.project.title}"${reason ? `. Reason: ${reason}` : ''}`,
          type: "INVITE_REJECTED",
          link: `/dashboard/student/project/${invitation.projectId}`
        }
      });
    });

    revalidatePath("/dashboard/teacher");
    return { success: true };
  } catch (error: any) {
    console.error("Error rejecting invitation:", error);
    throw new Error(error.message || "Failed to reject invitation");
  }
}

export async function getTeacherStats() {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    throw new Error("Unauthorized");
  }

  try {
    const [
      pendingInvitations,
      activeProjects,
      completedProjects,
      totalSupervised
    ] = await Promise.all([
      db.teamInvite.count({
        where: {
          receiverId: session.user.id,
          role: { in: ["SUPERVISOR", "CO_SUPERVISOR"] },
          status: "PENDING"
        }
      }),
      db.project.count({
        where: {
          OR: [
            { supervisorId: session.user.id },
            { coSupervisorId: session.user.id }
          ],
          status: { in: ["IN_PROGRESS", "PENDING_ADMIN_APPROVAL", "APPROVED"] }
        }
      }),
      db.project.count({
        where: {
          OR: [
            { supervisorId: session.user.id },
            { coSupervisorId: session.user.id }
          ],
          status: "COMPLETED"
        }
      }),
      db.project.count({
        where: {
          OR: [
            { supervisorId: session.user.id },
            { coSupervisorId: session.user.id }
          ]
        }
      })
    ]);

    return {
      pendingInvitations,
      activeProjects,
      completedProjects,
      totalSupervised,
      availableSlots: Math.max(0, 5 - activeProjects)
    };
  } catch (error) {
    console.error("Error fetching teacher stats:", error);
    throw new Error("Failed to fetch teacher statistics");
  }
}
