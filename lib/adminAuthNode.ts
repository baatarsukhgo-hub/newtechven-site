import crypto from "node:crypto";
import { parseAdminUsersEnv, type Role } from "./rbacCore";

const COOKIE_NAME = "ntv_admin";

type TokenPayload = {
  u: string; // username
  r: Role; // role
  exp: number; // epoch seconds
};

function secret() {
  return process.env.ADMIN_AUTH_SECRET || "dev-secret-change-me";
}

function b64urlEncode(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function b64urlDecode(input: string) {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  return Buffer.from(b64, "base64");
}

function sign(data: string) {
  return b64urlEncode(crypto.createHmac("sha256", secret()).update(data).digest());
}

export function adminCookieName() {
  return COOKIE_NAME;
}

export function createAdminToken(username: string, role: Role, ttlSeconds = 60 * 60 * 12) {
  const payload: TokenPayload = {
    u: username,
    r: role,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const payloadJson = JSON.stringify(payload);
  const payloadPart = b64urlEncode(payloadJson);
  const sig = sign(payloadPart);
  return `${payloadPart}.${sig}`;
}

export function verifyAdminToken(token: string | null | undefined): TokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadPart, sig] = parts;
  if (!payloadPart || !sig) return null;
  if (sign(payloadPart) !== sig) return null;
  let payload: unknown;
  try {
    payload = JSON.parse(b64urlDecode(payloadPart).toString("utf8")) as unknown;
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Partial<TokenPayload>;
  if (!p.u || typeof p.u !== "string") return null;
  if (!p.r || typeof p.r !== "string") return null;
  if (!p.exp || typeof p.exp !== "number") return null;
  if (p.exp < Math.floor(Date.now() / 1000)) return null;
  return { u: p.u, r: p.r as Role, exp: p.exp };
}

function parseCookieHeader(cookieHeader: string | null) {
  const result = new Map<string, string>();
  if (!cookieHeader) return result;
  const parts = cookieHeader.split(";").map((p) => p.trim());
  for (const part of parts) {
    if (!part) continue;
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    result.set(key, value);
  }
  return result;
}

export function getAdminTokenFromCookieHeader(cookieHeader: string | null | undefined) {
  const map = parseCookieHeader(cookieHeader ?? null);
  return map.get(COOKIE_NAME) ?? null;
}

export function getAdminPrincipalFromCookie(cookieHeader: string | null | undefined) {
  const token = getAdminTokenFromCookieHeader(cookieHeader);
  const payload = verifyAdminToken(token);
  if (!payload) return null;
  return { username: payload.u, role: payload.r, actor: `admin:${payload.u}` };
}

export function validateCredentials(username: string, password: string) {
  const envMap = parseAdminUsersEnv(process.env.ADMIN_BASIC_USERS);
  if (envMap.size === 0) return null;
  const entry = envMap.get(username);
  if (!entry) return null;
  if (entry.password !== password) return null;
  return { username, role: entry.role };
}

