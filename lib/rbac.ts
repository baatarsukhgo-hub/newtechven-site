import { headers } from "next/headers";
import { cookies } from "next/headers";
import { parseBasicAuthNode, type Role, can, type Permission } from "./rbacCore";
import { getAdminPrincipalFromCookie, validateCredentials } from "./adminAuthNode";

export { type Role, type Permission, can } from "./rbacCore";

export type AdminPrincipal = {
  username: string;
  role: Role;
  actor: string;
};

export function getAdminPrincipalFromRequest(request: Request): AdminPrincipal | null {
  const cookiePrincipal = getAdminPrincipalFromCookie(request.headers.get("cookie"));
  if (cookiePrincipal) return cookiePrincipal;

  const auth = parseBasicAuthNode(request.headers.get("authorization"));
  if (!auth) return null;
  const validated = validateCredentials(auth.username, auth.password);
  if (!validated) return null;
  return { username: validated.username, role: validated.role, actor: `admin:${validated.username}` };
}

export async function getAdminPrincipalFromHeaders(): Promise<AdminPrincipal | null> {
  const c = await cookies();
  const token = c.get("ntv_admin")?.value ?? null;
  const cookiePrincipal = getAdminPrincipalFromCookie(token ? `ntv_admin=${token}` : null);
  if (cookiePrincipal) return cookiePrincipal;

  const h = await headers();
  const auth = parseBasicAuthNode(h.get("authorization"));
  if (!auth) return null;
  const validated = validateCredentials(auth.username, auth.password);
  if (!validated) return null;
  return { username: validated.username, role: validated.role, actor: `admin:${validated.username}` };
}

export function requirePermission(principal: AdminPrincipal | null, permission: Permission) {
  if (!principal) return false;
  return can(principal.role, permission);
}
