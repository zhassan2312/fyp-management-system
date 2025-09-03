import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN") {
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
    const activityType = type || "GRADED_ASSIGNMENT";
    if (!["PROGRESS_UPDATE", "GRADED_ASSIGNMENT"].includes(activityType)) {
      return NextResponse.json(
        { error: "Invalid activity type" }, 
        { status: 400 }
      );
    }

    // Check if project exists
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        creator: true,
        members: true,
        supervisor: true,
        coSupervisor: true
      }
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" }, 
        { status: 404 }
      );
    }

    // Create the activity (admin can create in any project)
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
        },
        project: {
          include: {
            creator: true,
            members: true
          }
        }
      }
    });

    // Notify project members about the new activity
    const notificationMembers = [project.creator, ...project.members];
    
    // Import notification function
    const { createNotification } = await import("@/lib/actions/notifications");
    
    for (const member of notificationMembers) {
      await createNotification({
        userId: member.id,
        title: "New Activity Created",
        message: `Admin created a new ${activityType.toLowerCase().replace('_', ' ')}: ${title}`,
        type: "ACTIVITY_CREATED",
        link: `/dashboard/student/project/${projectId}`,
      });
    }

    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    console.error("Error creating admin activity:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const limit = searchParams.get("limit");

    // Build where clause
    const where: any = {};
    
    if (projectId) {
      where.projectId = projectId;
    }
    
    if (status && status !== "ALL") {
      where.status = status;
    }
    
    if (type && type !== "ALL") {
      where.type = type;
    }

    const activities = await db.activity.findMany({
      where,
      include: {
        creator: {
          include: {
            profile: true
          }
        },
        project: {
          select: {
            id: true,
            title: true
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
      },
      take: limit ? parseInt(limit) : undefined
    });

    return NextResponse.json({ activities });
  } catch (error) {
    console.error("Error fetching admin activities:", error);
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
