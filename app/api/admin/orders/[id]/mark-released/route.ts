import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId } from "@/lib/tokens";
import { sendOrderEmail } from "@/lib/notifications/orderEmail";
import { goodsReleasedEmail } from "@/lib/notifications/templates";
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

  const order = db
    .prepare("SELECT id, status, public_token as token, customer_email as email FROM orders WHERE id = ?")
    .get(orderId) as { id: string; status: OrderStatus; token: string; email: string | null } | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  const oldStatus = order.status;
  const newStatus: OrderStatus = "RELEASED_FROM_FACTORY";
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, oldStatus, newStatus, actorName, now, note ? note : "Бараа үйлдвэрээс гарсан.");

  if (order.email) {
    const emailPayload = goodsReleasedEmail({ orderToken: order.token });
    await sendOrderEmail({ orderId, to: order.email, subject: emailPayload.subject, html: emailPayload.html });
  }

  return NextResponse.json({ ok: true });
}
