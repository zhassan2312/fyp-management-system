import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { createNotification } from "@/lib/actions/notifications";
import { triggerPusherEvent } from "@/lib/pusher";

interface RouteParams {
  params: Promise<{
    activityId: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { activityId } = await params;

    // Check if user has access to this activity
    const activity = await db.activity.findFirst({
      where: {
        id: activityId,
        OR: [
          { creatorId: session.user.id },
          { project: { creatorId: session.user.id } },
          { project: { supervisorId: session.user.id } },
          { project: { coSupervisorId: session.user.id } },
          { project: { members: { some: { id: session.user.id } } } }
        ]
      }
    });

    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Get comments for this activity
    const comments = await db.comment.findMany({
      where: {
        activityId: activityId
      },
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

    return NextResponse.json({ comments });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { activityId } = await params;
    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "Comment content is required" }, 
        { status: 400 }
      );
    }

    // Check if user has access to this activity
    const activity = await db.activity.findFirst({
      where: {
        id: activityId,
        OR: [
          { creatorId: session.user.id },
          { project: { creatorId: session.user.id } },
          { project: { supervisorId: session.user.id } },
          { project: { coSupervisorId: session.user.id } },
          { project: { members: { some: { id: session.user.id } } } }
        ]
      },
      include: {
        project: {
          include: {
            creator: true,
            supervisor: true,
            coSupervisor: true,
            members: true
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

    // Create the comment
    const comment = await db.comment.create({
      data: {
        content: content.trim(),
        activityId: activityId,
        authorId: session.user.id
      },
      include: {
        author: {
          include: {
            profile: true
          }
        }
      }
    });

    // Notify project members about new comment (except the author)
    const allMembers = [
      activity.project.creator,
      activity.project.supervisor,
      activity.project.coSupervisor,
      ...activity.project.members
    ].filter((member): member is NonNullable<typeof member> => 
      member !== null && member.id !== session.user.id
    );

    // Send notifications
    for (const member of allMembers) {
      await createNotification({
        userId: member.id,
        title: "New Comment",
        message: `${session.user.name || session.user.email} commented on activity "${activity.title}"`,
        type: "COMMENT_ADDED",
        link: `/dashboard/activity/${activityId}`,
      });
    }

    // Trigger real-time update via Pusher
    await triggerPusherEvent(
      `activity-${activityId}`,
      "comment-added",
      comment
    );

    return NextResponse.json(comment);
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
