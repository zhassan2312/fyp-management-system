import { auth } from "@/server/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req: NextRequest & { auth: any }) => {
  const session = req.auth;
  const pathname = req.nextUrl.pathname;

  // Allow access to public routes without authentication
  const publicRoutes = [
    "/",
    "/login",
    "/register",
    "/account-pending",
    "/unauthorized",
    "/api/auth",
  ];

  // Check if current path is public or API route
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith("/api/auth")
  );

  const isApiRoute = pathname.startsWith("/api");
  const isStaticFile = pathname.startsWith("/_next") || pathname.includes(".");

  // Allow static files and API routes (except auth API which is handled above)
  if (isStaticFile) {
    return NextResponse.next();
  }

  // Handle unauthenticated users
  if (!session || !session.user) {
    // Redirect to login if trying to access protected routes
    if (!isPublicRoute && !isApiRoute) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Handle authenticated users
  const user = session.user;
  
  // Check if user account is active
  if (user.isActive === false && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/account-pending", req.url));
  }

  // Redirect from root path to appropriate dashboard
  if (pathname === "/") {
    switch (user.role) {
      case "STUDENT":
        return NextResponse.redirect(new URL("/dashboard/student", req.url));
      case "TEACHER":
        return NextResponse.redirect(new URL("/dashboard/teacher", req.url));
      case "ADMIN":
        return NextResponse.redirect(new URL("/dashboard/admin", req.url));
      default:
        return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // Redirect from generic dashboard to role-specific dashboard
  if (pathname === "/dashboard") {
    switch (user.role) {
      case "STUDENT":
        return NextResponse.redirect(new URL("/dashboard/student", req.url));
      case "TEACHER":
        return NextResponse.redirect(new URL("/dashboard/teacher", req.url));
      case "ADMIN":
        return NextResponse.redirect(new URL("/dashboard/admin", req.url));
      default:
        return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // Role-based access control for dashboard routes
  if (pathname.startsWith("/dashboard/")) {
    const requestedRole = pathname.split("/")[2]; // Extract role from path

    switch (requestedRole) {
      case "admin":
        if (user.role !== "ADMIN") {
          // Redirect to user's own dashboard
          const userDashboard = getUserDashboardPath(user.role);
          return NextResponse.redirect(new URL(userDashboard, req.url));
        }
        break;

      case "teacher":
        if (user.role !== "TEACHER") {
          const userDashboard = getUserDashboardPath(user.role);
          return NextResponse.redirect(new URL(userDashboard, req.url));
        }
        break;

      case "student":
        if (user.role !== "STUDENT") {
          const userDashboard = getUserDashboardPath(user.role);
          return NextResponse.redirect(new URL(userDashboard, req.url));
        }
        break;

      default:
        // Unknown dashboard route, redirect to user's dashboard
        const userDashboard = getUserDashboardPath(user.role);
        return NextResponse.redirect(new URL(userDashboard, req.url));
    }
  }

  // Redirect authenticated users away from auth pages
  if (pathname === "/login" || pathname === "/register") {
    const userDashboard = getUserDashboardPath(user.role);
    return NextResponse.redirect(new URL(userDashboard, req.url));
  }

  return NextResponse.next();
});

// Helper function to get user's dashboard path based on role
function getUserDashboardPath(role: string): string {
  switch (role) {
    case "STUDENT":
      return "/dashboard/student";
    case "TEACHER":
      return "/dashboard/teacher";
    case "ADMIN":
      return "/dashboard/admin";
    default:
      return "/login";
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes - except auth)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
