import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdminPermission, actor } from "@/lib/adminApi";
import { newId } from "@/lib/tokens";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

const ALLOWED_KEYS = new Set([
  "company_name",
  "company_address",
  "company_phone",
  "company_email",
  "bank_name",
  "bank_account",
  "bank_account_name",
]);

export async function POST(request: Request) {
  const guard = requireAdminPermission(request, "settings.manage");
  if (!guard.ok) return guard.response;

  const db = getDb();
  const now = new Date().toISOString();
  const actorName = actor(guard.principal);

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Буруу хүсэлт байна." }, { status: 400 });
  }

  const settings = (body as { settings?: unknown }).settings;
  if (!settings || typeof settings !== "object") {
    return NextResponse.json({ ok: false, error: "settings шаардлагатай." }, { status: 400 });
  }

  const entries = Object.entries(settings as Record<string, unknown>)
    .filter(([k]) => ALLOWED_KEYS.has(k))
    .map(([k, v]) => {
      const value = clampString(v, 2000);
      return { key: k, value: value ?? "" };
    });

  const upsert = db.prepare(
    "INSERT INTO company_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
  );
  for (const e of entries) {
    upsert.run(e.key, e.value, now);
  }

  db.prepare(
    "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(newId("audit"), "settings", "update_settings", actorName, now, JSON.stringify({ keys: entries.map((e) => e.key) }));

  return NextResponse.json({ ok: true });
}

