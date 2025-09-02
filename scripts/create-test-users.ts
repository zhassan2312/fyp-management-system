import { db } from "../src/server/db";
import bcrypt from "bcryptjs";

async function createTestUsers() {
  console.log("Creating test users...");

  try {
    // Create test admin user
    const adminPassword = await bcrypt.hash("admin123", 10);
    const admin = await db.user.create({
      data: {
        email: "admin@university.edu",
        password: adminPassword,
        role: "ADMIN",
        isActive: true,
        isSuperAdmin: true,
        profile: {
          create: {
            firstName: "Admin",
            lastName: "User",
            regNumber: "ADMIN001",
            department: "Administration",
          },
        },
      },
      include: { profile: true },
    });

    // Create test teacher user
    const teacherPassword = await bcrypt.hash("teacher123", 10);
    const teacher = await db.user.create({
      data: {
        email: "teacher@university.edu",
        password: teacherPassword,
        role: "TEACHER",
        isActive: true,
        profile: {
          create: {
            firstName: "John",
            lastName: "Professor",
            regNumber: "TEACH001",
            department: "Computer Science",
          },
        },
      },
      include: { profile: true },
    });

    // Create test student user
    const studentPassword = await bcrypt.hash("student123", 10);
    const student = await db.user.create({
      data: {
        email: "student@university.edu",
        password: studentPassword,
        role: "STUDENT",
        isActive: true,
        profile: {
          create: {
            firstName: "Jane",
            lastName: "Student",
            regNumber: "STU001",
            department: "Computer Science",
          },
        },
      },
      include: { profile: true },
    });

    // Create inactive student for testing approval flow
    const inactivePassword = await bcrypt.hash("inactive123", 10);
    const inactiveStudent = await db.user.create({
      data: {
        email: "inactive@university.edu",
        password: inactivePassword,
        role: "STUDENT",
        isActive: false, // Not activated
        profile: {
          create: {
            firstName: "Pending",
            lastName: "Student",
            regNumber: "STU002",
            department: "Computer Science",
          },
        },
      },
      include: { profile: true },
    });

    console.log("✅ Test users created successfully:");
    console.log("Admin:", admin.email, "- Password: admin123");
    console.log("Teacher:", teacher.email, "- Password: teacher123");
    console.log("Student:", student.email, "- Password: student123");
    console.log("Inactive Student:", inactiveStudent.email, "- Password: inactive123");
  } catch (error) {
    console.error("❌ Error creating test users:", error);
    throw error;
  }
}

createTestUsers()
  .catch((e) => {
    console.error("❌ Script failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
