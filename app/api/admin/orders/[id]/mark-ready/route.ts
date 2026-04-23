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
  const guard = requireAdminPermission(request, "production.update");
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
  const note = clampString((body as { note?: unknown }).note, 2000);

  const order = db.prepare("SELECT id, status FROM orders WHERE id = ?").get(orderId) as
    | { id: string; status: OrderStatus }
    | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  if (order.status === "CLOSED" || order.status === "REJECTED" || order.status === "CANCELLED") {
    return NextResponse.json({ ok: false, error: "Хаагдсан/цуцлагдсан захиалгыг өөрчилж болохгүй." }, { status: 400 });
  }

  const oldStatus = order.status;
  const newStatus: OrderStatus = "READY_FOR_PICKUP";
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, oldStatus, newStatus, actorName, now, note ? note : "Бэлэн болсон (авах боломжтой).");

  return NextResponse.json({ ok: true });
}

