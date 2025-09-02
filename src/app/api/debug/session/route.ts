import { auth } from "@/server/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  
  return NextResponse.json({
    session: session,
    userId: session?.user?.id,
    userEmail: session?.user?.email,
    userRole: session?.user?.role,
    userActive: session?.user?.isActive,
  });
}
