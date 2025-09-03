import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

interface RouteParams {
  params: Promise<{
    activityId: string;
  }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { activityId } = await params;
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, status, deadline, grade, feedback, type } = body;

    // Check if activity exists
    const existingActivity = await db.activity.findUnique({
      where: { id: activityId },
      include: {
        project: {
          include: {
            creator: true,
            members: true
          }
        }
      }
    });

    if (!existingActivity) {
      return NextResponse.json(
        { error: "Activity not found" }, 
        { status: 404 }
      );
    }

    // Update the activity
    const updateData: any = {};
    
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (deadline !== undefined) updateData.deadline = deadline ? new Date(deadline) : null;
    if (grade !== undefined) updateData.grade = grade;
    if (feedback !== undefined) updateData.feedback = feedback;
    if (type !== undefined) {
      updateData.type = type;
      updateData.isGradable = type === "GRADED_ASSIGNMENT";
    }

    const updatedActivity = await db.activity.update({
      where: { id: activityId },
      data: updateData,
      include: {
        creator: {
          include: {
            profile: true
          }
        },
        project: {
          include: {
            creator: true,
            members: true
          }
        }
      }
    });

    // Notify project members if status changed or grade assigned
    if (status && status !== existingActivity.status) {
      const { createNotification } = await import("@/lib/actions/notifications");
      const notificationMembers = [existingActivity.project.creator, ...existingActivity.project.members];
      
      for (const member of notificationMembers) {
        await createNotification({
          userId: member.id,
          title: "Activity Status Updated",
          message: `Activity "${existingActivity.title}" status changed to ${status.toLowerCase().replace('_', ' ')}`,
          type: "ACTIVITY_CREATED",
          link: `/dashboard/student/project/${existingActivity.project.id}`,
        });
      }
    }

    if (grade !== undefined && grade !== existingActivity.grade) {
      const { createNotification } = await import("@/lib/actions/notifications");
      const notificationMembers = [existingActivity.project.creator, ...existingActivity.project.members];
      
      for (const member of notificationMembers) {
        await createNotification({
          userId: member.id,
          title: "Activity Graded",
          message: `Activity "${existingActivity.title}" has been graded: ${grade}/100`,
          type: "GRADE_ASSIGNED",
          link: `/dashboard/student/project/${existingActivity.project.id}`,
        });
      }
    }

    return NextResponse.json({ activity: updatedActivity });
  } catch (error) {
    console.error("Error updating admin activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { activityId } = await params;
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if activity exists
    const activity = await db.activity.findUnique({
      where: { id: activityId },
      include: {
        project: {
          include: {
            creator: true,
            members: true
          }
        }
      }
    });

    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found" }, 
        { status: 404 }
      );
    }

    // Delete the activity
    await db.activity.delete({
      where: { id: activityId }
    });

    // Notify project members about deletion
    const { createNotification } = await import("@/lib/actions/notifications");
    const notificationMembers = [activity.project.creator, ...activity.project.members];
    
    for (const member of notificationMembers) {
      await createNotification({
        userId: member.id,
        title: "Activity Deleted",
        message: `Activity "${activity.title}" has been deleted by admin`,
        type: "ACTIVITY_CREATED",
        link: `/dashboard/student/project/${activity.project.id}`,
      });
    }

    return NextResponse.json({ message: "Activity deleted successfully" });
  } catch (error) {
    console.error("Error deleting admin activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { activityId } = await params;
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activity = await db.activity.findUnique({
      where: { id: activityId },
      include: {
        creator: {
          include: {
            profile: true
          }
        },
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
      }
    });

    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found" }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ activity });
  } catch (error) {
    console.error("Error fetching admin activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
