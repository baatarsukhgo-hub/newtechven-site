import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId } from "@/lib/tokens";
import { sendOrderEmail } from "@/lib/notifications/orderEmail";
import { quoteReadyEmail } from "@/lib/notifications/templates";
import { requireAdminPermission, actor } from "@/lib/adminApi";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = requireAdminPermission(request, "quotes.send");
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
    .prepare("SELECT id, status, customer_email as email FROM orders WHERE id = ?")
    .get(orderId) as { id: string; status: OrderStatus; email: string | null } | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  const quote = db
    .prepare(
      "SELECT public_token as token, total_mnt as totalMnt FROM quotes WHERE order_id = ? AND kind = 'CONFIRMED' ORDER BY created_at DESC LIMIT 1",
    )
    .get(orderId) as { token: string; totalMnt: number } | undefined;
  if (!quote) return NextResponse.json({ ok: false, error: "CONFIRMED quote олдсонгүй." }, { status: 400 });

  const oldStatus = order.status;
  const newStatus: OrderStatus = "WAITING_CUSTOMER_APPROVAL";
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, oldStatus, newStatus, actorName, now, note ? note : "Quote линк илгээлээ.");

  if (order.email) {
    const emailPayload = quoteReadyEmail({ quoteToken: quote.token, totalMnt: Number(quote.totalMnt) });
    await sendOrderEmail({ orderId, to: order.email, subject: emailPayload.subject, html: emailPayload.html });
  }

  return NextResponse.json({ ok: true });
}
