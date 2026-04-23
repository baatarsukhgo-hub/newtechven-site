import { NextResponse } from "next/server";
import { can } from "@/lib/rbacCore";
import { getAdminPrincipalFromRequest, type AdminPrincipal, type Permission } from "@/lib/rbac";

export function requireAdminPermission(request: Request, permission: Permission) {
  const principal = getAdminPrincipalFromRequest(request);
  if (!principal) {
    return { ok: false as const, response: NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 }) };
  }
  if (!can(principal.role, permission)) {
    return { ok: false as const, response: NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true as const, principal };
}

export function actor(principal: AdminPrincipal) {
  return principal.actor;
}

