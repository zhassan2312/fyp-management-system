"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createNotification } from "./notifications";

export async function getStudentProject() {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    throw new Error("Unauthorized");
  }

  const project = await db.project.findFirst({
    where: {
      creatorId: session.user.id,
    },
    include: {
      supervisor: {
        include: { profile: true }
      },
      coSupervisor: {
        include: { profile: true }
      },
      members: {
        include: { profile: true }
      },
      activities: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      _count: {
        select: {
          activities: true,
          members: true,
        }
      }
    },
  });

  return project;
}

export async function getTeachers() {
  const teachers = await db.user.findMany({
    where: {
      role: "TEACHER",
      isActive: true,
      profile: {
        isNot: null
      }
    },
    include: {
      profile: true,
      _count: {
        select: {
          supervisedProjects: true,
          coSupervisedProjects: true,
        }
      }
    },
    orderBy: [
      {
        profile: {
          firstName: "asc"
        }
      },
      {
        profile: {
          lastName: "asc"
        }
      }
    ]
  });

  return teachers;
}

export async function createProject(formData: FormData) {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    throw new Error("Unauthorized");
  }

  // Debug: Log the session user ID
  console.log("Session user ID:", session.user.id);
  console.log("Session user email:", session.user.email);

  // Verify user exists in database
  const userExists = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true }
  });
  
  console.log("User exists in DB:", userExists);
  
  if (!userExists) {
    throw new Error("User not found in database - please log in again");
  }

  // Check if student already has a project
  const existingProject = await db.project.findFirst({
    where: {
      creatorId: session.user.id,
    },
  });

  if (existingProject) {
    throw new Error("You already have a project");
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const image = formData.get("image") as string;
  const supervisorId = formData.get("supervisorId") as string;
  const coSupervisorId = formData.get("coSupervisorId") as string;

  if (!title || !description || !supervisorId) {
    throw new Error("Missing required fields");
  }

  if (supervisorId === coSupervisorId) {
    throw new Error("Supervisor and co-supervisor cannot be the same person");
  }

  try {
    // Create project and invitations in a transaction
    const result = await db.$transaction(async (tx) => {
      // Create the project
      const project = await tx.project.create({
        data: {
          title,
          description,
          image: image || null,
          creatorId: session.user.id,
          status: "PENDING_SUPERVISOR_APPROVAL",
        },
      });

      // Add creator as a member
      await tx.project.update({
        where: { id: project.id },
        data: {
          members: {
            connect: { id: session.user.id }
          }
        }
      });

      // Create supervisor invitation
      const supervisorInvite = await tx.teamInvite.create({
        data: {
          projectId: project.id,
          senderId: session.user.id,
          receiverId: supervisorId,
          role: "SUPERVISOR",
          status: "PENDING",
        },
      });

      // Create co-supervisor invitation if provided
      let coSupervisorInvite = null;
      if (coSupervisorId) {
        coSupervisorInvite = await tx.teamInvite.create({
          data: {
            projectId: project.id,
            senderId: session.user.id,
            receiverId: coSupervisorId,
            role: "CO_SUPERVISOR",
            status: "PENDING",
          },
        });
      }

      return { project, supervisorInvite, coSupervisorInvite };
    });

    // Create real-time notifications for supervisors (outside transaction)
    await createNotification({
      userId: supervisorId,
      title: "New Supervision Invitation",
      message: `You have been invited to supervise the project "${title}"`,
      type: "INVITE",
      link: `/dashboard/teacher`,
    });

    if (coSupervisorId) {
      await createNotification({
        userId: coSupervisorId,
        title: "New Co-Supervision Invitation",
        message: `You have been invited to co-supervise the project "${title}"`,
        type: "INVITE",
        link: `/dashboard/teacher`,
      });
    }

    revalidatePath("/dashboard/student");
    revalidatePath(`/dashboard/student/project/${result.project.id}`);
    
    // Return the project ID so we can redirect after the try-catch
    return { success: true, projectId: result.project.id };
  } catch (error) {
    console.error("Error creating project:", error);
    throw new Error("Failed to create project");
  }
}

export interface GradeData {
  titleDefenseGrade?: number;
  midDefenseGrade?: number;
  finalDefenseGrade?: number;
  practicalGrade?: number;
}

export async function updateProjectGrade(projectId: string, gradeData: GradeData) {
  const session = await auth();
  
  if (!session || session.user.role !== "TEACHER") {
    throw new Error("Unauthorized");
  }

  try {
    // Check if user is supervisor or co-supervisor of this project
    const project = await db.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { supervisorId: session.user.id },
          { coSupervisorId: session.user.id }
        ]
      },
      include: {
        creator: true,
        members: true
      }
    });

    if (!project) {
      throw new Error("Project not found or unauthorized");
    }

    const updatedProject = await db.project.update({
      where: { id: projectId },
      data: gradeData,
    });

    // Notify project members about grade update
    const allMembers = [project.creator, ...project.members];

    for (const member of allMembers) {
      await createNotification({
        userId: member.id,
        title: "Grade Updated",
        message: `Your project grades have been updated by your supervisor`,
        type: "GRADE_ASSIGNED",
        link: `/dashboard/student/project/${projectId}`,
      });
    }

    revalidatePath(`/dashboard/teacher/project/${projectId}`);
    revalidatePath(`/dashboard/student/project/${projectId}`);
    
    return { success: true, project: updatedProject };
  } catch (error) {
    console.error("Error updating project grade:", error);
    throw new Error("Failed to update project grade");
  }
}
