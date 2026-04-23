import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId, newPublicToken } from "@/lib/tokens";
import { sendOrderEmail } from "@/lib/notifications/orderEmail";
import { invoiceSentEmail } from "@/lib/notifications/templates";
import { requireAdminPermission, actor } from "@/lib/adminApi";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function newInvoiceNo() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(16).slice(2, 6).toUpperCase();
  return `INV-${y}${m}${day}-${rand}`;
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = requireAdminPermission(request, "invoices.generate");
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

  if (order.status !== "APPROVED_BY_CUSTOMER" && order.status !== "APPROVED_BY_STAFF") {
    return NextResponse.json({ ok: false, error: "Захиалга зөвшөөрөгдөөгүй байна." }, { status: 400 });
  }

  const quote = db
    .prepare(
      "SELECT total_mnt as totalMnt FROM quotes WHERE order_id = ? AND kind = 'CONFIRMED' ORDER BY created_at DESC LIMIT 1",
    )
    .get(orderId) as { totalMnt: number } | undefined;
  if (!quote) return NextResponse.json({ ok: false, error: "CONFIRMED quote олдсонгүй." }, { status: 400 });

  const invoiceNo = newInvoiceNo();
  const invoiceToken = newPublicToken();
  const amountMnt = Number(quote.totalMnt);

  db.prepare(
    "INSERT INTO invoices (id, order_id, public_token, invoice_no, amount_mnt, note, sent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("inv"), orderId, invoiceToken, invoiceNo, amountMnt, note ? note : null, now, now);

  const oldStatus = order.status;
  const newStatus: OrderStatus = "INVOICE_SENT";
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, oldStatus, newStatus, actorName, now, `Нэхэмжлэл үүсгэв/илгээлээ: ${invoiceNo}`);

  if (order.email) {
    const emailPayload = invoiceSentEmail({ invoiceToken, amountMnt, invoiceNo });
    await sendOrderEmail({ orderId, to: order.email, subject: emailPayload.subject, html: emailPayload.html });
  }

  return NextResponse.json({ ok: true });
}
