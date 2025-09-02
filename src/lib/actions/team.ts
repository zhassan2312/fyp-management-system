"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { revalidatePath } from "next/cache";
import { createNotification } from "./notifications";

export async function inviteStudentToTeam(formData: FormData) {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    throw new Error("Unauthorized");
  }

  const email = formData.get("email") as string;
  const projectId = formData.get("projectId") as string;

  if (!email || !projectId) {
    throw new Error("Missing required fields");
  }

  try {
    // Check if the project exists and user is the creator
    const project = await db.project.findFirst({
      where: {
        id: projectId,
        creatorId: session.user.id,
      },
      include: {
        members: true,
        invites: {
          where: {
            status: "PENDING",
          },
        },
      },
    });

    if (!project) {
      throw new Error("Project not found or you don't have permission");
    }

    // Find the user to invite
    const invitedUser = await db.user.findUnique({
      where: {
        email: email,
        role: "STUDENT",
        isActive: true,
      },
      include: {
        profile: true,
      },
    });

    if (!invitedUser) {
      throw new Error("Student not found or not active");
    }

    // Check if user is already a member
    const isAlreadyMember = project.members.some((member) => member.id === invitedUser.id);
    if (isAlreadyMember) {
      throw new Error("Student is already a team member");
    }

    // Check if there's already a pending invitation
    const existingInvite = project.invites.find(
      (invite) => invite.receiverId === invitedUser.id && invite.role === "MEMBER"
    );
    if (existingInvite) {
      throw new Error("Invitation already sent to this student");
    }

    // Check if user already has a project (students can only be in one project)
    const userProject = await db.project.findFirst({
      where: {
        members: {
          some: {
            id: invitedUser.id,
          },
        },
      },
    });

    if (userProject) {
      throw new Error("Student is already part of another project");
    }

    // Create the team invitation
    const teamInvite = await db.teamInvite.create({
      data: {
        projectId: project.id,
        senderId: session.user.id,
        receiverId: invitedUser.id,
        role: "MEMBER",
        status: "PENDING",
      },
    });

    // Create notification
    await createNotification({
      userId: invitedUser.id,
      title: "Team Invitation",
      message: `You have been invited to join the project "${project.title}"`,
      type: "INVITE",
      link: `/dashboard/student`,
    });

    revalidatePath(`/dashboard/student/project/${projectId}`);
    return { success: true, message: "Invitation sent successfully" };
  } catch (error) {
    console.error("Error inviting student:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to send invitation");
  }
}

export async function getTeamInvitations() {
  const session = await auth();
  
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const invitations = await db.teamInvite.findMany({
    where: {
      receiverId: session.user.id,
      status: "PENDING",
    },
    include: {
      project: {
        include: {
          creator: {
            include: {
              profile: true,
            },
          },
        },
      },
      sender: {
        include: {
          profile: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return invitations;
}

export async function respondToTeamInvitation(invitationId: string, response: "ACCEPTED" | "REJECTED") {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    throw new Error("Unauthorized");
  }

  try {
    const invitation = await db.teamInvite.findFirst({
      where: {
        id: invitationId,
        receiverId: session.user.id,
        status: "PENDING",
      },
      include: {
        project: true,
        sender: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!invitation) {
      throw new Error("Invitation not found");
    }

    // Check if user already has a project (for acceptance only)
    if (response === "ACCEPTED") {
      const userProject = await db.project.findFirst({
        where: {
          members: {
            some: {
              id: session.user.id,
            },
          },
        },
      });

      if (userProject) {
        throw new Error("You are already part of another project");
      }
    }

    // Update invitation status and add to project if accepted
    await db.$transaction(async (tx) => {
      // Update invitation status
      await tx.teamInvite.update({
        where: { id: invitationId },
        data: { status: response },
      });

      // If accepted, add user to project members
      if (response === "ACCEPTED") {
        await tx.project.update({
          where: { id: invitation.projectId },
          data: {
            members: {
              connect: { id: session.user.id },
            },
          },
        });

        // Notify project creator about acceptance
        await createNotification({
          userId: invitation.senderId,
          title: "Team Invitation Accepted",
          message: `${session.user.email} has joined your project "${invitation.project.title}"`,
          type: "PROJECT_UPDATE",
          link: `/dashboard/student/project/${invitation.projectId}`,
        });
      } else {
        // Notify project creator about rejection
        await createNotification({
          userId: invitation.senderId,
          title: "Team Invitation Declined",
          message: `${session.user.email} has declined to join your project "${invitation.project.title}"`,
          type: "PROJECT_UPDATE",
          link: `/dashboard/student/project/${invitation.projectId}`,
        });
      }
    });

    revalidatePath("/dashboard/student");
    if (response === "ACCEPTED") {
      revalidatePath(`/dashboard/student/project/${invitation.projectId}`);
    }

    return { success: true, message: response === "ACCEPTED" ? "Invitation accepted" : "Invitation declined" };
  } catch (error) {
    console.error("Error responding to invitation:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to respond to invitation");
  }
}

export async function removeTeamMember(projectId: string, memberId: string) {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    throw new Error("Unauthorized");
  }

  try {
    // Check if the project exists and user is the creator
    const project = await db.project.findFirst({
      where: {
        id: projectId,
        creatorId: session.user.id,
      },
    });

    if (!project) {
      throw new Error("Project not found or you don't have permission");
    }

    // Cannot remove the creator
    if (memberId === session.user.id) {
      throw new Error("Cannot remove yourself from the project");
    }

    // Remove member from project
    await db.project.update({
      where: { id: projectId },
      data: {
        members: {
          disconnect: { id: memberId },
        },
      },
    });

    // Notify the removed member
    const removedUser = await db.user.findUnique({
      where: { id: memberId },
      include: { profile: true },
    });

    if (removedUser) {
      await createNotification({
        userId: memberId,
        title: "Removed from Project",
        message: `You have been removed from the project "${project.title}"`,
        type: "PROJECT_UPDATE",
        link: `/dashboard/student`,
      });
    }

    revalidatePath(`/dashboard/student/project/${projectId}`);
    return { success: true, message: "Team member removed successfully" };
  } catch (error) {
    console.error("Error removing team member:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to remove team member");
  }
}
