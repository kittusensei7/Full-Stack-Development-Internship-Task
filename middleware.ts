import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Local representation of Role enum to bypass Edge Runtime imports from @prisma/client
enum Role {
  USER = "USER",
  ADMIN = "ADMIN",
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Check if route is admin related and verify role
    if (path.startsWith("/admin") || path.startsWith("/api/admin")) {
      const userRole = token?.role as Role | undefined;
      
      if (userRole !== Role.ADMIN) {
        // If API route, return unauthorized JSON, else redirect to home
        if (path.startsWith("/api")) {
          return new NextResponse(
            JSON.stringify({ message: "Forbidden: Admin role required" }),
            { status: 403, headers: { "Content-Type": "application/json" } }
          );
        }
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token, // Require a logged-in user
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
