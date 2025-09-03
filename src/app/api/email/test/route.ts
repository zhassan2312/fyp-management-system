import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { sendEmail } from "@/lib/email";

// POST /api/email/test - Send test email
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email address is required" },
        { status: 400 }
      );
    }

    // Send a test email using the GENERAL_NOTIFICATION type
    const result = await sendEmail({
      to: email,
      type: 'GENERAL_NOTIFICATION',
      data: {
        recipientName: 'Admin',
        title: 'Email System Test',
        message: 'This is a test email to verify that the email system is working correctly.',
        details: 'If you received this email, the FYP Management System email functionality is properly configured and operational.',
        actionUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        actionText: 'Go to Dashboard'
      }
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to send test email' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully",
      emailId: result.id
    });

  } catch (error) {
    console.error("Error sending test email:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
