export type Role = "ADMIN" | "SALES" | "FACTORY" | "MANAGER";

export type Permission =
  | "orders.read"
  | "orders.write"
  | "quotes.confirm"
  | "quotes.send"
  | "approve.on_behalf"
  | "invoices.generate"
  | "invoices.send"
  | "production.update"
  | "prices.manage"
  | "products.manage"
  | "customers.manage"
  | "settings.manage";

const rolePermissions: Record<Role, ReadonlySet<Permission>> = {
  ADMIN: new Set([
    "orders.read",
    "orders.write",
    "quotes.confirm",
    "quotes.send",
    "approve.on_behalf",
    "invoices.generate",
    "invoices.send",
    "production.update",
    "prices.manage",
    "products.manage",
    "customers.manage",
    "settings.manage",
  ]),
  SALES: new Set([
    "orders.read",
    "quotes.confirm",
    "quotes.send",
    "approve.on_behalf",
    "invoices.generate",
    "invoices.send",
  ]),
  FACTORY: new Set(["orders.read", "orders.write", "quotes.confirm", "production.update"]),
  MANAGER: new Set(["orders.read"]),
};

export function isRole(value: string): value is Role {
  return value === "ADMIN" || value === "SALES" || value === "FACTORY" || value === "MANAGER";
}

export function can(role: Role, permission: Permission) {
  return rolePermissions[role].has(permission);
}

export function parseAdminUsersEnv(envValue: string | undefined) {
  // Format: user=password:ROLE;user2=password2:ROLE
  // Example: admin=pass:ADMIN;sales=pass:SALES;factory=pass:FACTORY;manager=pass:MANAGER
  const map = new Map<string, { password: string; role: Role }>();
  const raw = (envValue ?? "").trim();
  if (!raw) return map;

  for (const entry of raw.split(";").map((x) => x.trim()).filter(Boolean)) {
    const [userPart, rest] = entry.split("=", 2);
    const user = (userPart ?? "").trim();
    if (!user || !rest) continue;
    const [password, rolePart] = rest.split(":", 2);
    const role = (rolePart ?? "").trim();
    if (!password || !isRole(role)) continue;
    map.set(user, { password, role });
  }
  return map;
}

export function parseBasicAuthNode(header: string | null) {
  if (!header || !header.startsWith("Basic ")) return null;
  try {
    const decoded = Buffer.from(header.slice("Basic ".length).trim(), "base64").toString("utf8");
    const [username, password] = decoded.split(":");
    if (!username || password === undefined) return null;
    return { username, password };
  } catch {
    return null;
  }
}

export function parseBasicAuthWeb(header: string | null) {
  if (!header || !header.startsWith("Basic ")) return null;
  try {
    const decoded = atob(header.slice("Basic ".length).trim());
    const [username, password] = decoded.split(":");
    if (!username || password === undefined) return null;
    return { username, password };
  } catch {
    return null;
  }
}

