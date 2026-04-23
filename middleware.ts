import { NextResponse, type NextRequest } from "next/server";
import { parseBasicAuthWeb } from "@/lib/rbacCore";
import {
  adminCookieName,
  createAdminToken,
  getAdminPrincipalFromCookie,
  validateCredentials,
} from "@/lib/adminAuthEdge";

function apiUnauthorized() {
  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (
      pathname.startsWith("/admin/login") ||
      pathname.startsWith("/api/admin/login") ||
      pathname.startsWith("/api/admin/logout")
    ) {
      return NextResponse.next();
    }

    return handleAdmin(request);
  }

  return NextResponse.next();
}

async function handleAdmin(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const principal = await getAdminPrincipalFromCookie(request.headers.get("cookie"));
  if (principal) return NextResponse.next();

  // Fallback: allow basic auth and convert it into a session cookie.
  const basic = parseBasicAuthWeb(request.headers.get("authorization"));
  if (basic) {
    const validated = validateCredentials(basic.username, basic.password);
    if (validated) {
      const token = await createAdminToken(validated.username, validated.role);
      const res = NextResponse.next();
      res.cookies.set(adminCookieName(), token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: false,
      });
      return res;
    }
  }

  if (pathname.startsWith("/api/admin")) return apiUnauthorized();

  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
