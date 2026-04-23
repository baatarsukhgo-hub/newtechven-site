import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId, newPublicToken } from "@/lib/tokens";
import { sendOrderEmail } from "@/lib/notifications/orderEmail";
import { dispatchReadyEmail } from "@/lib/notifications/templates";
import { requireAdminPermission, actor } from "@/lib/adminApi";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function newDocNo() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(16).slice(2, 6).toUpperCase();
  return `DSP-${y}${m}${day}-${rand}`;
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
    .prepare("SELECT id, status, customer_email as email FROM orders WHERE id = ?")
    .get(orderId) as { id: string; status: OrderStatus; email: string | null } | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  const docNo = newDocNo();
  const dispatchToken = newPublicToken();

  db.prepare(
    "INSERT INTO dispatch_documents (id, order_id, public_token, doc_no, note, sent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("dsp"), orderId, dispatchToken, docNo, note ? note : null, now, now);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, order.status, order.status, actorName, now, `Зарлагын баримт үүсгэв: ${docNo}`);

  if (order.email) {
    const emailPayload = dispatchReadyEmail({ dispatchToken, docNo });
    await sendOrderEmail({ orderId, to: order.email, subject: emailPayload.subject, html: emailPayload.html });
  }

  return NextResponse.json({ ok: true });
}
