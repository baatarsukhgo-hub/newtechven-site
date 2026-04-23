import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId } from "@/lib/tokens";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export async function POST(request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const db = getDb();
  const now = new Date().toISOString();

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Буруу хүсэлт байна." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const action = clampString(payload.action, 40);
  const note = clampString(payload.note, 2000);

  if (action !== "approve" && action !== "decline") {
    return NextResponse.json({ ok: false, error: "Үйлдэл буруу байна." }, { status: 400 });
  }

  const quote = db
    .prepare("SELECT order_id as orderId FROM quotes WHERE public_token = ? AND kind = 'CONFIRMED'")
    .get(token) as { orderId: string } | undefined;
  if (!quote) return NextResponse.json({ ok: false, error: "Үнийн санал олдсонгүй." }, { status: 404 });

  const order = db
    .prepare("SELECT id, status FROM orders WHERE id = ?")
    .get(quote.orderId) as { id: string; status: OrderStatus } | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  const oldStatus = order.status;
  const newStatus: OrderStatus = action === "approve" ? "APPROVED_BY_CUSTOMER" : "REJECTED";

  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, order.id);

  const logNote =
    action === "approve"
      ? note
        ? `Харилцагч зөвшөөрөв. Тайлбар: ${note}`
        : "Харилцагч зөвшөөрөв."
      : note
        ? `Харилцагч татгалзав. Тайлбар: ${note}`
        : "Харилцагч татгалзав.";

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), order.id, oldStatus, newStatus, "customer", now, logNote);

  return NextResponse.json({ ok: true });
}

