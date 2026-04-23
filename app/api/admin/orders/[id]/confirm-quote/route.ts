import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId, newPublicToken } from "@/lib/tokens";
import { requireAdminPermission, actor } from "@/lib/adminApi";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = requireAdminPermission(request, "quotes.confirm");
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
  const leadTimeDaysRaw = (body as { leadTimeDays?: unknown }).leadTimeDays;
  const leadTimeDays = typeof leadTimeDaysRaw === "number" ? leadTimeDaysRaw : Number(leadTimeDaysRaw);
  const confirmedTotalRaw = (body as { confirmedTotalMnt?: unknown }).confirmedTotalMnt;
  const confirmedTotalMnt = typeof confirmedTotalRaw === "number" ? confirmedTotalRaw : Number(confirmedTotalRaw);

  const order = db
    .prepare("SELECT id, type, status FROM orders WHERE id = ?")
    .get(orderId) as { id: string; type: "ROUND" | "RECT"; status: OrderStatus } | undefined;
  if (!order) {
    return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });
  }

  let totalMnt: number | null = null;
  if (order.type === "ROUND") {
    const latestPreliminary = db
      .prepare(
        "SELECT total_mnt as totalMnt FROM quotes WHERE order_id = ? AND kind = 'PRELIMINARY' ORDER BY created_at DESC LIMIT 1",
      )
      .get(orderId) as { totalMnt: number } | undefined;
    totalMnt = latestPreliminary ? Number(latestPreliminary.totalMnt) : null;
    if (!totalMnt) {
      const sum = db
        .prepare("SELECT COALESCE(SUM(line_total_mnt), 0) as sumMnt FROM order_items WHERE order_id = ?")
        .get(orderId) as { sumMnt: number };
      totalMnt = Number(sum.sumMnt);
    }
  } else {
    if (!Number.isFinite(confirmedTotalMnt) || confirmedTotalMnt <= 0) {
      return NextResponse.json({ ok: false, error: "Дөрвөлжин захиалгад нийт үнэ оруулна уу." }, { status: 400 });
    }
    totalMnt = Math.round(confirmedTotalMnt);
  }

  if (!totalMnt || totalMnt <= 0) {
    return NextResponse.json({ ok: false, error: "Нийт үнэ олдсонгүй." }, { status: 400 });
  }

  const oldStatus = order.status;
  const newStatus: OrderStatus = "QUOTE_CONFIRMED";

  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO quotes (id, order_id, public_token, kind, subtotal_mnt, total_mnt, lead_time_days, note, created_by, created_at) VALUES (?, ?, ?, 'CONFIRMED', ?, ?, ?, ?, ?, ?)",
  ).run(
    newId("qte"),
    orderId,
    newPublicToken(),
    totalMnt,
    totalMnt,
    Number.isFinite(leadTimeDays) ? Math.trunc(leadTimeDays) : null,
    note ? note : null,
    actorName,
    now,
  );

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, oldStatus, newStatus, actorName, now, note ? note : "Quote баталгаажуулсан.");

  return NextResponse.json({ ok: true });
}

