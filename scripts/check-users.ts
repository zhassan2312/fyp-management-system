import { db } from "../src/server/db";

async function checkUsers() {
  const users = await db.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true
    }
  });
  
  console.log('Users in database:');
  users.forEach(user => {
    console.log(`ID: ${user.id}, Email: ${user.email}, Role: ${user.role}, Active: ${user.isActive}`);
  });
  
  await db.$disconnect();
}

checkUsers().catch(console.error);
