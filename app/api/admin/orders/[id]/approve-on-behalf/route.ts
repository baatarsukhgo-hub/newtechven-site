import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId } from "@/lib/tokens";
import { requireAdminPermission, actor } from "@/lib/adminApi";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = requireAdminPermission(request, "approve.on_behalf");
  if (!guard.ok) return guard.response;

  const { id: orderId } = await ctx.params;
  const db = getDb();
  const now = new Date().toISOString();
  const actorName = actor(guard.principal);

  let body: unknown = {};
  try {
    body = (await request.json()) as unknown;
  } catch {
    body = {};
  }

  const reason = clampString((body as { reason?: unknown }).reason, 2000);
  if (!reason || reason.length < 3) {
    return NextResponse.json(
      { ok: false, error: "Харилцагчийн өмнөөс зөвшөөрөх үед reason заавал байна." },
      { status: 400 },
    );
  }

  const order = db
    .prepare("SELECT id, status FROM orders WHERE id = ?")
    .get(orderId) as { id: string; status: OrderStatus } | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  const oldStatus = order.status;
  const newStatus: OrderStatus = "APPROVED_BY_STAFF";
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, oldStatus, newStatus, actorName, now, `On behalf approval. Reason: ${reason}`);

  return NextResponse.json({ ok: true });
}

