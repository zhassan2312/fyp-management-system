import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import { getTeachers } from "@/lib/actions/project";
import CreateProjectForm from "./create-project-form";

export default async function CreateProjectPage() {
  const session = await auth();
  
  if (!session || session.user.role !== "STUDENT") {
    redirect("/unauthorized");
  }

  const teachers = await getTeachers();

  return <CreateProjectForm teachers={teachers} />;
}
