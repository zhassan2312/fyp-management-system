import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@/server/auth";
import { z } from "zod";

const f = createUploadthing();

export const ourFileRouter = {
  projectImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const session = await auth();
      
      if (!session?.user) {
        throw new Error("Unauthorized");
      }

      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("File URL:", file.url);
      
      return { uploadedBy: metadata.userId };
    }),
    
  activityFiles: f({
    image: { maxFileSize: "8MB", maxFileCount: 10 },
    pdf: { maxFileSize: "8MB", maxFileCount: 10 },
    text: { maxFileSize: "8MB", maxFileCount: 10 },
    blob: { maxFileSize: "8MB", maxFileCount: 10 }
  })
    .input(z.object({ activityId: z.string() }))
    .middleware(async ({ req, input }) => {
      const session = await auth();
      
      if (!session?.user) {
        throw new Error("Unauthorized");
      }

      // TODO: Add authorization check to ensure user can upload to this activity
      // This would involve checking if the user is a member of the project

      return { 
        userId: session.user.id,
        activityId: input.activityId
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Activity file upload complete for userId:", metadata.userId);
      console.log("Activity ID:", metadata.activityId);
      console.log("File URL:", file.url);
      
      return { 
        uploadedBy: metadata.userId,
        activityId: metadata.activityId,
        fileUrl: file.url,
        fileName: file.name,
        fileSize: file.size,
        fileKey: file.key
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
