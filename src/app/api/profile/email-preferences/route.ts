import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { z } from "zod";
import { defaultEmailPreferences, type EmailPreferences } from "@/lib/email";

const emailPreferencesSchema = z.object({
  grades: z.boolean(),
  comments: z.boolean(),
  projectUpdates: z.boolean(),
  deadlines: z.boolean(),
  invitations: z.boolean(),
  announcements: z.boolean(),
  systemAlerts: z.boolean(),
  adminNotifications: z.boolean().optional(),
});

// GET /api/profile/email-preferences - Get email preferences
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
      select: { emailPreferences: true }
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }

    const preferences = (profile.emailPreferences as unknown as EmailPreferences) || defaultEmailPreferences;

    return NextResponse.json(preferences);
  } catch (error) {
    console.error("Error fetching email preferences:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/profile/email-preferences - Update email preferences
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const preferences = emailPreferencesSchema.parse(body);

    const updatedProfile = await db.profile.update({
      where: { userId: session.user.id },
      data: {
        emailPreferences: preferences as any, // JSON field
      },
      select: { emailPreferences: true }
    });

    return NextResponse.json(updatedProfile.emailPreferences);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid preferences data", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error updating email preferences:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
