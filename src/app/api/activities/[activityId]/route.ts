import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { createNotification } from "@/lib/actions/notifications";

interface RouteParams {
  params: Promise<{
    activityId: string;
  }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { activityId } = await params;
    const body = await request.json();
    const { title, description, status, deadline, attachments, grade, feedback } = body;

    // Find the activity and check permissions
    const activity = await db.activity.findFirst({
      where: {
        id: activityId,
        OR: [
          { creatorId: session.user.id },
          // Allow supervisors to edit activities and grade them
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
      return NextResponse.json(
        { error: "Activity not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Update the activity
    const updatedActivity = await db.activity.update({
      where: { id: activityId },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(status && { status }),
        ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null }),
        ...(attachments && { attachments }),
        ...(grade !== undefined && { grade }),
        ...(feedback !== undefined && { feedback }),
      },
      include: {
        creator: {
          include: {
            profile: true
          }
        }
      }
    });

    // Notify project members about activity update
    const allMembers = [
      activity.project.creator,
      activity.project.supervisor,
      activity.project.coSupervisor,
      ...activity.project.members
    ].filter((member): member is NonNullable<typeof member> => 
      member !== null && member.id !== session.user.id
    );

    const isGrading = grade !== undefined || feedback !== undefined;
    const notificationMessage = isGrading 
      ? `Activity "${updatedActivity.title}" has been graded in project "${activity.project.title}"`
      : `Activity "${updatedActivity.title}" was updated in project "${activity.project.title}"`;
    
    const notificationType = isGrading ? "GRADE_ASSIGNED" : "ACTIVITY_UPDATED";

    for (const member of allMembers) {
      await createNotification({
        userId: member.id,
        title: isGrading ? "Activity Graded" : "Activity Updated",
        message: notificationMessage,
        type: notificationType,
        link: `/dashboard/project/${activity.projectId}/activities`,
      });
    }

    return NextResponse.json({ activity: updatedActivity });
  } catch (error) {
    console.error("Error updating activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { activityId } = await params;

    // Find the activity and check permissions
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
      return NextResponse.json(
        { error: "Activity not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Delete the activity (this will cascade delete comments due to schema)
    await db.activity.delete({
      where: { id: activityId }
    });

    // Notify project members about activity deletion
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
        title: "Activity Deleted",
        message: `Activity "${activity.title}" was deleted from project "${activity.project.title}"`,
        type: "ACTIVITY_DELETED",
        link: `/dashboard/project/${activity.projectId}/activities`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
