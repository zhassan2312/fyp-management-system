import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { createNotification } from "@/lib/actions/notifications";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, title, description, status, deadline, attachments, type } = body;

    // Validate required fields
    if (!projectId || !title || !description) {
      return NextResponse.json(
        { error: "Missing required fields" }, 
        { status: 400 }
      );
    }

    // Validate activity type
    const activityType = type || "PROGRESS_UPDATE";
    if (!["PROGRESS_UPDATE", "GRADED_ASSIGNMENT"].includes(activityType)) {
      return NextResponse.json(
        { error: "Invalid activity type" }, 
        { status: 400 }
      );
    }

    // Only admins can create graded assignments
    if (activityType === "GRADED_ASSIGNMENT" && session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only admins can create graded assignments" }, 
        { status: 403 }
      );
    }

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
      },
      include: {
        members: true,
        creator: true,
        supervisor: true,
        coSupervisor: true
      }
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Create the activity
    const activity = await db.activity.create({
      data: {
        title,
        description,
        status: status || "PENDING",
        deadline: deadline ? new Date(deadline) : null,
        attachments: attachments || [],
        type: activityType,
        isGradable: activityType === "GRADED_ASSIGNMENT",
        projectId,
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
        message: `New activity "${title}" was added to project "${project.title}"`,
        type: "ACTIVITY_CREATED",
        link: `/dashboard/project/${projectId}/activities`,
      });
    }

    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    console.error("Error creating activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" }, 
        { status: 400 }
      );
    }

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
      return NextResponse.json(
        { error: "Project not found or unauthorized" }, 
        { status: 404 }
      );
    }

    // Fetch activities for this project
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

    return NextResponse.json({ activities });
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
