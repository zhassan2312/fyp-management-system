import { db } from "./src/server/db.ts";

async function checkDatabase() {
  console.log("=== Database Check ===");
  
  // Check all users
  const users = await db.user.findMany({
    include: {
      profile: true
    }
  });
  
  console.log("\n--- Users ---");
  users.forEach(user => {
    console.log(`${user.email} - ${user.role} - Active: ${user.isActive}`);
    if (user.profile) {
      console.log(`  Name: ${user.profile.firstName} ${user.profile.lastName}`);
    }
  });
  
  // Check all projects
  const projects = await db.project.findMany({
    include: {
      creator: {
        include: { profile: true }
      },
      supervisor: {
        include: { profile: true }
      },
      coSupervisor: {
        include: { profile: true }
      },
      members: {
        include: { profile: true }
      }
    }
  });
  
  console.log("\n--- Projects ---");
  projects.forEach(project => {
    console.log(`${project.title} - Status: ${project.status}`);
    console.log(`  Creator: ${project.creator.email}`);
    if (project.supervisor) {
      console.log(`  Supervisor: ${project.supervisor.email}`);
    } else {
      console.log(`  Supervisor: None assigned`);
    }
    if (project.coSupervisor) {
      console.log(`  Co-Supervisor: ${project.coSupervisor.email}`);
    }
    console.log(`  Members: ${project.members.length}`);
    project.members.forEach(member => {
      console.log(`    - ${member.email}`);
    });
    console.log("");
  });
  
  // Check team invites
  const invites = await db.teamInvite.findMany({
    include: {
      project: true,
      sender: { include: { profile: true } },
      receiver: { include: { profile: true } }
    }
  });
  
  console.log("\n--- Team Invites ---");
  invites.forEach(invite => {
    console.log(`Project: ${invite.project.title}`);
    console.log(`  From: ${invite.sender.email} to ${invite.receiver.email}`);
    console.log(`  Role: ${invite.role} - Status: ${invite.status}`);
    console.log("");
  });
}

checkDatabase()
  .then(() => {
    console.log("Database check completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error:", error);
    process.exit(1);
  });
