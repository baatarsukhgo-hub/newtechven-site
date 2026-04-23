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

function b64urlFromBase64(b64: string) {
  return b64.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64FromB64url(input: string) {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  return input.replace(/-/g, "+").replace(/_/g, "/") + pad;
}

function bytesToBase64(bytes: Uint8Array) {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  // eslint-disable-next-line no-undef
  return btoa(binary);
}

function base64ToBytes(b64: string) {
  if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(b64, "base64"));
  // eslint-disable-next-line no-undef
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function b64urlEncodeUtf8(input: string) {
  const enc = new TextEncoder();
  return b64urlFromBase64(bytesToBase64(enc.encode(input)));
}

function b64urlDecodeUtf8(input: string) {
  const bytes = base64ToBytes(base64FromB64url(input));
  return new TextDecoder().decode(bytes);
}

let cachedKey: Promise<CryptoKey> | null = null;
async function getHmacKey() {
  if (!cachedKey) {
    const keyData = new TextEncoder().encode(secret());
    cachedKey = crypto.subtle.importKey("raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  }
  return cachedKey;
}

async function sign(data: string) {
  const key = await getHmacKey();
  const bytes = new TextEncoder().encode(data);
  const sig = await crypto.subtle.sign("HMAC", key, bytes);
  return b64urlFromBase64(bytesToBase64(new Uint8Array(sig)));
}

export function adminCookieName() {
  return COOKIE_NAME;
}

export async function createAdminToken(username: string, role: Role, ttlSeconds = 60 * 60 * 12) {
  const payload: TokenPayload = {
    u: username,
    r: role,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const payloadPart = b64urlEncodeUtf8(JSON.stringify(payload));
  const sig = await sign(payloadPart);
  return `${payloadPart}.${sig}`;
}

export async function verifyAdminToken(token: string | null | undefined): Promise<TokenPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadPart, sig] = parts;
  if (!payloadPart || !sig) return null;
  const expected = await sign(payloadPart);
  if (expected !== sig) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(b64urlDecodeUtf8(payloadPart)) as unknown;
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

export async function getAdminPrincipalFromCookie(cookieHeader: string | null | undefined) {
  const token = getAdminTokenFromCookieHeader(cookieHeader);
  const payload = await verifyAdminToken(token);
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

