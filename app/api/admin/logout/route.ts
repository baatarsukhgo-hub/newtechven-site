import { NextResponse } from "next/server";
import { adminCookieName } from "@/lib/adminAuthNode";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/", request.url), { status: 302 });
  res.cookies.set(adminCookieName(), "", { httpOnly: true, sameSite: "lax", path: "/", secure: false, maxAge: 0 });
  return res;
}
