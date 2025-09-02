import { db } from "../src/server/db";

async function createProfiles() {
  console.log("Creating profiles for test users...");

  // Get all users without profiles
  const usersWithoutProfiles = await db.user.findMany({
    where: {
      profile: null
    },
    select: {
      id: true,
      email: true,
      role: true
    }
  });

  console.log(`Found ${usersWithoutProfiles.length} users without profiles`);

  for (const user of usersWithoutProfiles) {
    let firstName, lastName, department;
    
    if (user.email.includes("admin")) {
      firstName = "Admin";
      lastName = "User";
      department = "Administration";
    } else if (user.email.includes("teacher")) {
      firstName = "Teacher";
      lastName = user.email.includes("1") ? "One" : "Two";
      department = user.email.includes("cs") ? "Computer Science" : "Engineering";
    } else if (user.email.includes("student")) {
      firstName = "Student";
      lastName = user.email.includes("1") ? "One" : "Two";
      department = null; // Students might not have departments
    } else {
      // Default values
      firstName = "User";
      lastName = "Unknown";
      department = null;
    }

    await db.profile.create({
      data: {
        userId: user.id,
        firstName,
        lastName,
        department
      }
    });

    console.log(`Created profile for ${user.email}: ${firstName} ${lastName}`);
  }

  console.log("Profiles created successfully!");
  await db.$disconnect();
}

createProfiles().catch((error) => {
  console.error("Error creating profiles:", error);
  process.exit(1);
});
