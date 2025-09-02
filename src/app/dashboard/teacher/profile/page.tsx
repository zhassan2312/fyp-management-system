import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { TeacherProfileClient } from "./teacher-profile-client";

export default async function TeacherProfilePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "TEACHER") {
    redirect("/dashboard");
  }

  // Get user with profile and related data
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      supervisedProjects: {
        orderBy: {
          createdAt: "desc"
        }
      },
      coSupervisedProjects: {
        orderBy: {
          createdAt: "desc"
        }
      },
      createdActivities: {
        select: {
          id: true,
          title: true,
          description: true,
          type: true,
          createdAt: true,
        },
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
    <TeacherProfileClient 
      user={user}
    />
  );
}
