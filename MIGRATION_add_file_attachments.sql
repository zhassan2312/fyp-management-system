-- Migration: Add FileAttachment model for activity file uploads
-- This migration adds a new FileAttachment table to store file metadata
-- and establishes a relationship with the Activity table

-- Add FileAttachment table
CREATE TABLE "FileAttachment" (
    "id" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "uploadedById" TEXT NOT NULL,
    "uploadKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FileAttachment_pkey" PRIMARY KEY ("id")
);

-- Create indexes for FileAttachment
CREATE INDEX "FileAttachment_activityId_idx" ON "FileAttachment"("activityId");
CREATE INDEX "FileAttachment_uploadedById_idx" ON "FileAttachment"("uploadedById");

-- Add foreign key constraints
ALTER TABLE "FileAttachment" ADD CONSTRAINT "FileAttachment_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FileAttachment" ADD CONSTRAINT "FileAttachment_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON UPDATE CASCADE;

-- Note: Run this migration using: npx prisma migrate dev --name add_file_attachments
-- Make sure PostgreSQL database is running before executing the migration
