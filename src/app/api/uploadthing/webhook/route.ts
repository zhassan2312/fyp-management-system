import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

// Helper function to categorize file types
function categorizeFileType(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'document';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'document';
  if (mimeType.includes('text') || mimeType.includes('javascript') || mimeType.includes('json')) return 'code';
  return 'other';
}

// POST /api/uploadthing/webhook - Handle upload completion
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Verify the webhook is from UploadThing
    const { eventType, data } = body;
    
    if (eventType === "upload.completed") {
      // Extract file and metadata from UploadThing webhook
      const { file, metadata } = data;
      
      if (metadata?.activityId && metadata?.userId) {
        // Create file attachment record in database
        const fileType = categorizeFileType(file.type || 'application/octet-stream');
        
        await db.fileAttachment.create({
          data: {
            activityId: metadata.activityId,
            fileName: file.name,
            originalName: file.name,
            fileUrl: file.url,
            fileSize: file.size,
            mimeType: file.type || 'application/octet-stream',
            fileType: fileType,
            uploadKey: file.key,
            uploadedById: metadata.userId,
          }
        });
        
        console.log(`File attachment created for activity ${metadata.activityId}`);
      }
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error handling UploadThing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
