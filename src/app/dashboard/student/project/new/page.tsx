import { redirect } from "next/navigation";

export default function NewProjectPage() {
  // Redirect from /new to /create for consistency
  redirect("/dashboard/student/project/create");
}
