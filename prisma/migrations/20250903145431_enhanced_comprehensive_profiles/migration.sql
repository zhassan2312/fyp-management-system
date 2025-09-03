-- AlterTable
ALTER TABLE "public"."Profile" ADD COLUMN     "advisor" TEXT,
ADD COLUMN     "batch" TEXT,
ADD COLUMN     "cgpa" DOUBLE PRECISION,
ADD COLUMN     "courses" TEXT,
ADD COLUMN     "currentAddress" TEXT,
ADD COLUMN     "dateOfBirth" TIMESTAMP(3),
ADD COLUMN     "designation" TEXT,
ADD COLUMN     "emailPreferences" JSONB,
ADD COLUMN     "emailVerificationExpires" TIMESTAMP(3),
ADD COLUMN     "emailVerificationToken" TEXT,
ADD COLUMN     "emailVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "emergencyContact" TEXT,
ADD COLUMN     "emergencyPhone" TEXT,
ADD COLUMN     "employeeId" TEXT,
ADD COLUMN     "experience" INTEGER,
ADD COLUMN     "faculty" TEXT,
ADD COLUMN     "gender" TEXT,
ADD COLUMN     "googleScholar" TEXT,
ADD COLUMN     "joiningDate" TIMESTAMP(3),
ADD COLUMN     "linkedIn" TEXT,
ADD COLUMN     "major" TEXT,
ADD COLUMN     "nationality" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "officeHours" TEXT,
ADD COLUMN     "officeLocation" TEXT,
ADD COLUMN     "orcid" TEXT,
ADD COLUMN     "passwordResetExpires" TIMESTAMP(3),
ADD COLUMN     "passwordResetToken" TEXT,
ADD COLUMN     "permanentAddress" TEXT,
ADD COLUMN     "personalEmail" TEXT,
ADD COLUMN     "program" TEXT,
ADD COLUMN     "publications" TEXT,
ADD COLUMN     "qualification" TEXT,
ADD COLUMN     "religion" TEXT,
ADD COLUMN     "researchGate" TEXT,
ADD COLUMN     "researchInterests" TEXT,
ADD COLUMN     "section" TEXT,
ADD COLUMN     "semester" INTEGER,
ADD COLUMN     "specialization" TEXT,
ADD COLUMN     "status" TEXT DEFAULT 'ACTIVE',
ADD COLUMN     "studentId" TEXT,
ADD COLUMN     "website" TEXT,
ADD COLUMN     "year" INTEGER;

-- CreateTable
CREATE TABLE "public"."FileAttachment" (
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

-- CreateIndex
CREATE INDEX "FileAttachment_activityId_idx" ON "public"."FileAttachment"("activityId");

-- CreateIndex
CREATE INDEX "FileAttachment_uploadedById_idx" ON "public"."FileAttachment"("uploadedById");

-- AddForeignKey
ALTER TABLE "public"."FileAttachment" ADD CONSTRAINT "FileAttachment_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "public"."Activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FileAttachment" ADD CONSTRAINT "FileAttachment_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
