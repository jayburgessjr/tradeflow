import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Super admin routes
    if (path.startsWith("/admin")) {
      if (token?.role !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/app/dashboard", req.url));
      }
    }

    // App routes - require tenant
    if (path.startsWith("/app")) {
      if (!token?.tenantId && path !== "/app/onboarding") {
        return NextResponse.redirect(new URL("/app/onboarding", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;

        // Public routes
        if (
          path === "/" ||
          path.startsWith("/auth") ||
          path.startsWith("/pricing") ||
          path.startsWith("/features") ||
          path.startsWith("/t/") // public lead capture forms
        ) {
          return true;
        }

        // Protected routes require authentication
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/app/:path*",
    "/admin/:path*",
    "/api/app/:path*",
    "/api/admin/:path*",
  ],
};
