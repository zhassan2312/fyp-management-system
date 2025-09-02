-- AlterTable
ALTER TABLE "public"."Activity" ADD COLUMN     "isGradable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'PROGRESS_UPDATE';

-- CreateIndex
CREATE INDEX "Activity_type_idx" ON "public"."Activity"("type");
