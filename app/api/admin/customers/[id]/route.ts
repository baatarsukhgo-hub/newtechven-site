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

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = requireAdminPermission(request, "customers.manage");
  if (!guard.ok) return guard.response;

  const { id } = await ctx.params;
  const db = getDb();
  const now = new Date().toISOString();
  const actorName = actor(guard.principal);

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Буруу хүсэлт байна." }, { status: 400 });
  }

  const internalNote = clampString((body as { internalNote?: unknown }).internalNote, 4000);
  if (internalNote === null) {
    return NextResponse.json({ ok: false, error: "internalNote буруу байна." }, { status: 400 });
  }

  const exists = db.prepare("SELECT id FROM customers WHERE id = ?").get(id) as { id: string } | undefined;
  if (!exists) return NextResponse.json({ ok: false, error: "Харилцагч олдсонгүй." }, { status: 404 });

  db.prepare("UPDATE customers SET internal_note = ?, updated_at = ? WHERE id = ?").run(
    internalNote ? internalNote : null,
    now,
    id,
  );

  db.prepare(
    "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(newId("audit"), "customers", "update_internal_note", actorName, now, JSON.stringify({ customerId: id }));

  return NextResponse.json({ ok: true });
}

