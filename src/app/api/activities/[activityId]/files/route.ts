import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { z } from "zod";

// Helper function to categorize file types
function categorizeFileType(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'document';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'document';
  if (mimeType.includes('text') || mimeType.includes('javascript') || mimeType.includes('json')) return 'code';
  return 'other';
}

// Schema for creating file attachments
const createFileAttachmentSchema = z.object({
  fileName: z.string(),
  originalName: z.string(),
  fileUrl: z.string().url(),
  fileSize: z.number().positive(),
  mimeType: z.string(),
  uploadKey: z.string(),
});

// GET /api/activities/[activityId]/files - Get all files for an activity
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ activityId: string }> }
) {
  try {
    const params = await context.params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // First check if the activity exists and user has access
    const activity = await db.activity.findUnique({
      where: { id: params.activityId },
      include: {
        project: {
          include: {
            members: true,
            supervisor: true,
            coSupervisor: true,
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

    // Check if user has access to the activity
    const isProjectMember = activity.project.members.some(
      (member) => member.id === session.user.id
    );
    const isSupervisor = activity.project.supervisor?.id === session.user.id;
    const isCoSupervisor = activity.project.coSupervisor?.id === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isProjectMember && !isSupervisor && !isCoSupervisor && !isAdmin) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Get all files for the activity
    const files = await db.fileAttachment.findMany({
      where: { activityId: params.activityId },
      include: {
        uploadedBy: {
          include: {
            profile: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(files);
  } catch (error) {
    console.error("Error fetching activity files:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/activities/[activityId]/files - Create file attachment records
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ activityId: string }> }
) {
  try {
    const params = await context.params;
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // Validate if it's a single file or array of files
    const filesData = Array.isArray(body) ? body : [body];
    
    for (const fileData of filesData) {
      createFileAttachmentSchema.parse(fileData);
    }

    // Check if the activity exists and user has access
    const activity = await db.activity.findUnique({
      where: { id: params.activityId },
      include: {
        project: {
          include: {
            members: true,
            supervisor: true,
            coSupervisor: true,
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

    // Check if user can upload files to this activity
    const isProjectMember = activity.project.members.some(
      (member) => member.id === session.user.id
    );
    const isSupervisor = activity.project.supervisor?.id === session.user.id;
    const isCoSupervisor = activity.project.coSupervisor?.id === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isProjectMember && !isSupervisor && !isCoSupervisor && !isAdmin) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Create file attachment records in database
    const createdFiles = await Promise.all(
      filesData.map(async (fileData) => {
        const fileType = categorizeFileType(fileData.mimeType);
        
        return await db.fileAttachment.create({
          data: {
            activityId: params.activityId,
            fileName: fileData.fileName,
            originalName: fileData.originalName,
            fileUrl: fileData.fileUrl,
            fileSize: fileData.fileSize,
            mimeType: fileData.mimeType,
            fileType: fileType,
            uploadKey: fileData.uploadKey,
            uploadedById: session.user.id,
          },
          include: {
            uploadedBy: {
              include: {
                profile: true
              }
            }
          }
        });
      })
    );

    return NextResponse.json(createdFiles, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid file data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error creating file attachments:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
