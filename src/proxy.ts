import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js Middleware
 *
 * Responsibilities:
 *  1. Protect /admin/* UI routes — redirect to /admin/login if no admin_token cookie.
 *  2. Protect /api/admin/* routes — return 401 if no admin_token cookie (except login/create).
 *  3. Inject the `x-pathname` request header so the root layout can distinguish
 *     admin pages from storefront pages without client-side JS.
 *
 * The matcher covers every route EXCEPT Next.js internals (_next/static, _next/image)
 * and the favicon, so that x-pathname is always available to the layout.
 */
export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Admin UI route protection ──────────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    const adminToken = request.cookies.get("admin_token")?.value;

    if (pathname === "/admin/login") {
      // Already logged-in admins should be redirected to the dashboard
      if (adminToken) {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
      }
      return NextResponse.next();
    }

    if (!adminToken) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // ── Admin API route protection ─────────────────────────────────────────────
  if (pathname.startsWith("/api/admin")) {
    const publicAdminRoutes = ["/api/admin/login", "/api/admin/create"];

    if (!publicAdminRoutes.includes(pathname)) {
      const adminToken = request.cookies.get("admin_token")?.value;

      if (!adminToken) {
        return NextResponse.json(
          { success: false, error: "Unauthorized: Admin session required" },
          { status: 401 }
        );
      }
    }
  }

  // ── Inject x-pathname header for all matched routes ────────────────────────
  // The root layout reads this header to decide whether to render the
  // storefront Navbar or the AdminHeader, and whether to show the Footer/CartDrawer.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  /*
   * Match every route except:
   *  - Next.js static assets  (_next/static)
   *  - Next.js image optimiser (_next/image)
   *  - favicon.ico
   *
   * This ensures x-pathname is injected on every page request so the
   * root layout always knows the current pathname.
   */
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
