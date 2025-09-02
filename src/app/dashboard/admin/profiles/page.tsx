import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { AdminUserProfilesClient } from "./admin-user-profiles-client";

export default async function AdminUserProfilesPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get all users with their profiles
  const users = await db.user.findMany({
    include: {
      profile: true,
      _count: {
        select: {
          createdProjects: true,
          supervisedProjects: true,
          coSupervisedProjects: true,
          memberOf: true,
          createdActivities: true,
          comments: true,
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return (
    <AdminUserProfilesClient 
      users={users}
      currentUser={session.user}
    />
  );
}
