import { redirect } from "next/navigation";
import { auth } from "@/server/auth";

interface ProjectActivitiesPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ProjectActivitiesPage({ params }: ProjectActivitiesPageProps) {
  const { projectId } = await params;
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Redirect to appropriate role-specific activities page
  if (session.user.role === "STUDENT") {
    redirect(`/dashboard/student/project/${projectId}/activities`);
  } else if (session.user.role === "TEACHER") {
    redirect(`/dashboard/teacher/project/${projectId}/activities`);
  } else if (session.user.role === "ADMIN") {
    redirect(`/dashboard/admin/project/${projectId}`);
  }

  // Default redirect
  redirect("/dashboard");
}
