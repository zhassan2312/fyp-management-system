import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/notification-bell";
import { LogOut, Home, User } from "lucide-react";

async function signOut() {
  "use server";
  const { signOut } = await import("@/server/auth");
  await signOut({ redirectTo: "/login" });
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (!session.user.isActive) {
    redirect("/account-pending");
  }

  const getDashboardPath = () => {
    switch (session.user.role) {
      case "ADMIN":
        return "/dashboard/admin";
      case "TEACHER":
        return "/dashboard/teacher";
      case "STUDENT":
        return "/dashboard/student";
      default:
        return "/dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Navigation */}
            <div className="flex items-center space-x-8">
              <Link href={getDashboardPath()} className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                  <span className="text-white font-bold text-sm">FYP</span>
                </div>
                <span className="font-semibold text-gray-900">Management System</span>
              </Link>
              
              <div className="hidden md:flex items-center space-x-4">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={getDashboardPath()}>
                    <Home className="h-4 w-4 mr-2" />
                    Dashboard
                  </Link>
                </Button>
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {/* Notification Bell */}
              <NotificationBell />
              
              {/* User Info */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{session.user.email}</p>
                  <p className="text-xs text-gray-500 capitalize">{session.user.role.toLowerCase()}</p>
                </div>
                
                {/* Sign Out */}
                <form action={signOut}>
                  <Button variant="ghost" size="sm" type="submit">
                    <LogOut className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>{children}</main>
    </div>
  );
}
