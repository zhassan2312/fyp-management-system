import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { triggerPusherEvent } from "@/lib/pusher";

interface RouteParams {
  params: Promise<{
    commentId: string;
  }>;
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { commentId } = await params;
    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "Comment content is required" }, 
        { status: 400 }
      );
    }

    // Find the comment and check if user is the author
    const existingComment = await db.comment.findFirst({
      where: {
        id: commentId,
        authorId: session.user.id
      },
      include: {
        activity: true
      }
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: "Comment not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Update the comment
    const updatedComment = await db.comment.update({
      where: { id: commentId },
      data: { 
        content: content.trim(),
        updatedAt: new Date()
      },
      include: {
        author: {
          include: {
            profile: true
          }
        }
      }
    });

    // Trigger real-time update via Pusher
    await triggerPusherEvent(
      `activity-${existingComment.activityId}`,
      "comment-updated",
      updatedComment
    );

    return NextResponse.json(updatedComment);
  } catch (error) {
    console.error("Error updating comment:", error);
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

    const { commentId } = await params;

    // Find the comment and check if user is the author or has admin privileges
    const comment = await db.comment.findFirst({
      where: {
        id: commentId,
        OR: [
          { authorId: session.user.id },
          // Allow supervisors to delete comments in their projects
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
      }
    });

    if (!comment) {
      return NextResponse.json(
        { error: "Comment not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Delete the comment
    await db.comment.delete({
      where: { id: commentId }
    });

    // Trigger real-time update via Pusher
    await triggerPusherEvent(
      `activity-${comment.activityId}`,
      "comment-deleted",
      { commentId }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
