import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { z } from "zod";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

// Schema for file attachment creation
const createFileAttachmentSchema = z.object({
  activityId: z.string(),
  fileName: z.string(),
  originalName: z.string(),
  fileUrl: z.string(),
  fileSize: z.number(),
  mimeType: z.string(),
  uploadKey: z.string(),
});

// Schema for file attachment update
const updateFileAttachmentSchema = z.object({
  fileName: z.string().optional(),
  originalName: z.string().optional(),
});

// GET /api/files/[fileId] - Get file details
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ fileId: string }> }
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

    const file = await db.fileAttachment.findUnique({
      where: { id: params.fileId },
      include: {
        activity: {
          include: {
            project: {
              include: {
                members: true,
                supervisor: true,
                coSupervisor: true,
              }
            }
          }
        },
        uploadedBy: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!file) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // Check if user has access to the file (project member, supervisor, or admin)
    const isProjectMember = file.activity.project.members.some(
      (member) => member.id === session.user.id
    );
    const isSupervisor = file.activity.project.supervisor?.id === session.user.id;
    const isCoSupervisor = file.activity.project.coSupervisor?.id === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isProjectMember && !isSupervisor && !isCoSupervisor && !isAdmin) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    return NextResponse.json(file);
  } catch (error) {
    console.error("Error fetching file:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/files/[fileId] - Delete file
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ fileId: string }> }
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

    const file = await db.fileAttachment.findUnique({
      where: { id: params.fileId },
      include: {
        activity: {
          include: {
            project: {
              include: {
                members: true,
                supervisor: true,
                coSupervisor: true,
              }
            }
          }
        }
      }
    });

    if (!file) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // Check if user can delete the file (uploader, project creator, supervisor, or admin)
    const isUploader = file.uploadedById === session.user.id;
    const isProjectCreator = file.activity.project.creatorId === session.user.id;
    const isSupervisor = file.activity.project.supervisor?.id === session.user.id;
    const isCoSupervisor = file.activity.project.coSupervisor?.id === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isUploader && !isProjectCreator && !isSupervisor && !isCoSupervisor && !isAdmin) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // Delete from UploadThing
    try {
      await utapi.deleteFiles([file.uploadKey]);
    } catch (utError) {
      console.error("Error deleting file from UploadThing:", utError);
      // Continue with database deletion even if UploadThing deletion fails
    }

    // Delete from database
    await db.fileAttachment.delete({
      where: { id: params.fileId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PATCH /api/files/[fileId] - Update file metadata
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ fileId: string }> }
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
    const validatedData = updateFileAttachmentSchema.parse(body);

    const file = await db.fileAttachment.findUnique({
      where: { id: params.fileId },
      include: {
        activity: {
          include: {
            project: {
              include: {
                members: true,
                supervisor: true,
                coSupervisor: true,
              }
            }
          }
        }
      }
    });

    if (!file) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // Check if user can update the file (uploader, project creator, supervisor, or admin)
    const isUploader = file.uploadedById === session.user.id;
    const isProjectCreator = file.activity.project.creatorId === session.user.id;
    const isSupervisor = file.activity.project.supervisor?.id === session.user.id;
    const isCoSupervisor = file.activity.project.coSupervisor?.id === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isUploader && !isProjectCreator && !isSupervisor && !isCoSupervisor && !isAdmin) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    const updatedFile = await db.fileAttachment.update({
      where: { id: params.fileId },
      data: validatedData,
      include: {
        uploadedBy: {
          include: {
            profile: true
          }
        }
      }
    });

    return NextResponse.json(updatedFile);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error updating file:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
