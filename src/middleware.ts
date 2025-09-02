import { auth } from "@/server/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req: NextRequest & { auth: any }) => {
  const token = req.auth;
  const pathname = req.nextUrl.pathname;

  // If user is not authenticated and trying to access protected routes
  if (!token && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // If user is authenticated but not active
  if (token && !token.isActive && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/account-pending", req.url));
  }

  // Role-based route protection
  if (token && pathname.startsWith("/dashboard")) {
    const userRole = token.role;

    // Admin routes
    if (pathname.startsWith("/dashboard/admin") && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    // Teacher routes
    if (pathname.startsWith("/dashboard/teacher") && userRole !== "TEACHER") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    // Student routes
    if (pathname.startsWith("/dashboard/student") && userRole !== "STUDENT") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    // Redirect to appropriate dashboard based on role
    if (pathname === "/dashboard") {
      switch (userRole) {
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
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
