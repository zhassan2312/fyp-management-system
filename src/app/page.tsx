import { redirect } from "next/navigation";
import { auth } from "@/server/auth";

export default async function HomePage() {
  const session = await auth();
  
  if (session) {
    // Redirect authenticated users to their respective dashboards
    switch (session.user.role) {
      case "STUDENT":
        redirect("/dashboard/student");
      case "TEACHER":
        redirect("/dashboard/teacher");
      case "ADMIN":
        redirect("/dashboard/admin");
      default:
        redirect("/dashboard");
    }
  }
  
  // Redirect unauthenticated users to login
  redirect("/login");
}
