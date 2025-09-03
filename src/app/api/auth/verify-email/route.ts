import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";

// GET /api/auth/verify-email?token=... - Verify email with token
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: "Verification token is required" },
        { status: 400 }
      );
    }

    // Find profile with matching token
    const profile = await db.profile.findFirst({
      where: {
        emailVerificationToken: token,
        emailVerificationExpires: {
          gt: new Date() // Token not expired
        }
      },
      include: { user: true }
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Invalid or expired verification token" },
        { status: 400 }
      );
    }

    // Update profile to mark email as verified
    await db.profile.update({
      where: { id: profile.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpires: null,
      }
    });

    // Activate user account
    await db.user.update({
      where: { id: profile.userId },
      data: {
        isActive: true,
        emailVerified: new Date(),
      }
    });

    return NextResponse.json({
      success: true,
      message: "Email verified successfully"
    });

  } catch (error) {
    console.error("Error verifying email:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
