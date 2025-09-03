import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { rejectInvitation } from "@/lib/actions/teacher";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ inviteId: string }> }
) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { inviteId } = await params;
    
    if (!inviteId) {
      return NextResponse.json(
        { error: "Invitation ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { reason } = body;

    const result = await rejectInvitation(inviteId, reason);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error rejecting invitation:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
