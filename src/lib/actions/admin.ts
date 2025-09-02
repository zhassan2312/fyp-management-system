"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { revalidatePath } from "next/cache";
import { createNotification } from "./notifications";

export async function getAllUsers() {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const users = await db.user.findMany({
    include: {
      profile: true,
      _count: {
        select: {
          createdProjects: true,
          memberOf: true,
          supervisedProjects: true,
          coSupervisedProjects: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return users;
}

export async function toggleUserActivation(userId: string) {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Prevent deactivating super admins
    if (user.isSuperAdmin && user.isActive) {
      throw new Error("Cannot deactivate super admin");
    }

    // Only super admins can manage other admins
    if (user.role === "ADMIN" && !session.user.isSuperAdmin) {
      throw new Error("Only super admins can manage other admins");
    }

    const updatedUser = await db.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });

    // Create notification for the user
    const action = updatedUser.isActive ? "activated" : "deactivated";
    await createNotification({
      userId: userId,
      title: `Account ${action}`,
      message: `Your account has been ${action} by an administrator.`,
      type: "ACCOUNT_STATUS",
      link: "/dashboard",
    });

    revalidatePath("/dashboard/admin");
    return { success: true, message: `User ${action} successfully` };
  } catch (error) {
    console.error("Error toggling user activation:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to update user");
  }
}

export async function updateUserRole(userId: string, newRole: "STUDENT" | "TEACHER" | "ADMIN") {
  const session = await auth();
  
  if (!session || !session.user.isSuperAdmin) {
    throw new Error("Only super admins can change user roles");
  }

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Prevent changing super admin role
    if (user.isSuperAdmin) {
      throw new Error("Cannot change super admin role");
    }

    await db.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    // Create notification for the user
    await createNotification({
      userId: userId,
      title: "Role Updated",
      message: `Your role has been changed to ${newRole} by an administrator.`,
      type: "ROLE_CHANGE",
      link: "/dashboard",
    });

    revalidatePath("/dashboard/admin");
    return { success: true, message: "User role updated successfully" };
  } catch (error) {
    console.error("Error updating user role:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to update user role");
  }
}

export async function getAllProjects() {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const projects = await db.project.findMany({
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
      _count: {
        select: {
          activities: true,
          invites: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return projects;
}

export async function updateProjectStatus(projectId: string, status: string) {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  try {
    const project = await db.project.update({
      where: { id: projectId },
      data: { status: status as any },
      include: {
        creator: true,
        members: true,
      },
    });

    // Notify all project members about status change
    const memberIds = project.members.map(member => member.id);
    for (const memberId of memberIds) {
      await createNotification({
        userId: memberId,
        title: "Project Status Updated",
        message: `Your project "${project.title}" status has been updated to ${status.replace("_", " ")}`,
        type: "PROJECT_UPDATE",
        link: `/dashboard/student/project/${projectId}`,
      });
    }

    revalidatePath("/dashboard/admin");
    return { success: true, message: "Project status updated successfully" };
  } catch (error) {
    console.error("Error updating project status:", error);
    throw new Error("Failed to update project status");
  }
}

export async function updateProjectGrades(
  projectId: string,
  grades: {
    titleDefenseGrade?: number;
    midDefenseGrade?: number;
    finalDefenseGrade?: number;
    practicalGrade?: number;
  }
) {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  try {
    const project = await db.project.update({
      where: { id: projectId },
      data: grades,
      include: {
        creator: true,
        members: true,
      },
    });

    // Notify all project members about grade assignment
    const memberIds = project.members.map(member => member.id);
    for (const memberId of memberIds) {
      await createNotification({
        userId: memberId,
        title: "Grades Assigned",
        message: `Grades have been assigned to your project "${project.title}"`,
        type: "GRADE_ASSIGNED",
        link: `/dashboard/student/project/${projectId}`,
      });
    }

    revalidatePath("/dashboard/admin");
    return { success: true, message: "Project grades updated successfully" };
  } catch (error) {
    console.error("Error updating project grades:", error);
    throw new Error("Failed to update project grades");
  }
}

export async function deleteProject(projectId: string) {
  const session = await auth();
  
  if (!session || !session.user.isSuperAdmin) {
    throw new Error("Only super admins can delete projects");
  }

  try {
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        members: true,
      },
    });

    if (!project) {
      throw new Error("Project not found");
    }

    // Notify all project members about deletion
    const memberIds = project.members.map(member => member.id);
    for (const memberId of memberIds) {
      await createNotification({
        userId: memberId,
        title: "Project Deleted",
        message: `Your project "${project.title}" has been deleted by an administrator`,
        type: "PROJECT_UPDATE",
        link: "/dashboard/student",
      });
    }

    await db.project.delete({
      where: { id: projectId },
    });

    revalidatePath("/dashboard/admin");
    return { success: true, message: "Project deleted successfully" };
  } catch (error) {
    console.error("Error deleting project:", error);
    throw new Error("Failed to delete project");
  }
}
