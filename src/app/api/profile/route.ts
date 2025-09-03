import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      studentId, // Maps to regNumber
      employeeId, // Maps to regNumber
      department,
      phoneNumber, // Maps to phone
      bio, // Maps to address
      academicYear, // Not supported yet
      specialization, // Not supported yet
      officeLocation, // Not supported yet
      researchInterests, // Not supported yet
    } = body;

    // Map UI fields to database fields
    const profileData = {
      firstName,
      lastName,
      regNumber: studentId || employeeId, // Use either student or employee ID
      department,
      phone: phoneNumber,
      address: bio, // Temporarily store bio as address
    };

    // Check if profile exists
    const existingProfile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    let profile;

    if (existingProfile) {
      // Update existing profile
      profile = await db.profile.update({
        where: { userId: session.user.id },
        data: profileData,
      });
    } else {
      // Create new profile
      profile = await db.profile.create({
        data: {
          userId: session.user.id,
          ...profileData,
        },
      });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
