import { NextResponse } from "next/server";
import { adminCookieName, createAdminToken, validateCredentials } from "@/lib/adminAuthNode";

export const runtime = "nodejs";

export async function POST(request: Request) {
  function unauthorized() {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("error", "1");
    return NextResponse.redirect(url, { status: 302 });
  }

  const contentType = request.headers.get("content-type") || "";

  let username = "";
  let password = "";

  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    username = String(form.get("username") ?? "").trim();
    password = String(form.get("password") ?? "");
  } else if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => null)) as any;
    username = String(body?.username ?? "").trim();
    password = String(body?.password ?? "");
  } else {
    const form = await request.formData().catch(() => null);
    if (form) {
      username = String(form.get("username") ?? "").trim();
      password = String(form.get("password") ?? "");
    }
  }

  const validated = validateCredentials(username, password);
  if (!validated) return unauthorized();

  const token = createAdminToken(validated.username, validated.role);
  const res = NextResponse.redirect(new URL("/admin", request.url), { status: 302 });
  res.cookies.set(adminCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: false,
  });
  return res;
}
