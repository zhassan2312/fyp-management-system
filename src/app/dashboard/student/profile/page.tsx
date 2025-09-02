import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { StudentProfileClient } from "./student-profile-client";

export default async function StudentProfilePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "STUDENT") {
    redirect("/dashboard");
  }

  // Get user with profile and related data
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      createdProjects: {
        orderBy: {
          createdAt: "desc"
        }
      },
      memberOf: {
        orderBy: {
          createdAt: "desc"
        }
      },
      createdActivities: {
        orderBy: {
          createdAt: "desc"
        }
      },
    }
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <StudentProfileClient 
      user={user}
    />
  );
}
