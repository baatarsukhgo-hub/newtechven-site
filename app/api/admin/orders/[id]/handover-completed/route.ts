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

function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isIsoDateTime(value: string) {
  return /^\d{4}-\d{2}-\d{2}T/.test(value);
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

  const handoverName = clampString((body as { handoverName?: unknown }).handoverName, 120);
  const handoverPhone = clampString((body as { handoverPhone?: unknown }).handoverPhone, 40);
  const handoverAtRaw = clampString((body as { handoverAt?: unknown }).handoverAt, 40);
  const note = clampString((body as { note?: unknown }).note, 2000);

  if (!handoverName || handoverName.length < 2) {
    return NextResponse.json({ ok: false, error: "Хүлээн авсан хүний нэр шаардлагатай." }, { status: 400 });
  }
  if (!handoverPhone || handoverPhone.length < 6) {
    return NextResponse.json({ ok: false, error: "Хүлээн авсан хүний утас шаардлагатай." }, { status: 400 });
  }

  const handoverAt =
    handoverAtRaw && (isIsoDate(handoverAtRaw) || isIsoDateTime(handoverAtRaw))
      ? handoverAtRaw
      : now;

  const order = db.prepare("SELECT id, status FROM orders WHERE id = ?").get(orderId) as
    | { id: string; status: OrderStatus }
    | undefined;
  if (!order) return NextResponse.json({ ok: false, error: "Захиалга олдсонгүй." }, { status: 404 });

  if (order.status === "CLOSED" || order.status === "REJECTED" || order.status === "CANCELLED") {
    return NextResponse.json({ ok: false, error: "Хаагдсан/цуцлагдсан захиалгыг өөрчилж болохгүй." }, { status: 400 });
  }

  const latestDispatch = db
    .prepare("SELECT id FROM dispatch_documents WHERE order_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(orderId) as { id: string } | undefined;

  let dispatchId = latestDispatch?.id ?? null;
  if (!dispatchId) {
    // Ensure there is a dispatch doc to attach handover details to.
    dispatchId = newId("dsp");
    const docNo = `DSP-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
    db.prepare(
      "INSERT INTO dispatch_documents (id, order_id, public_token, doc_no, note, sent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(dispatchId, orderId, newPublicToken(), docNo, note ? note : null, now, now);
  }

  db.prepare("UPDATE dispatch_documents SET handover_name = ?, handover_phone = ?, handover_at = ? WHERE id = ?").run(
    handoverName,
    handoverPhone,
    handoverAt,
    dispatchId,
  );

  const oldStatus = order.status;
  const newStatus: OrderStatus = "HANDOVER_COMPLETED";
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(newStatus, now, orderId);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(
    newId("log"),
    orderId,
    oldStatus,
    newStatus,
    actorName,
    now,
    note ? note : `Хүлээлцсэн: ${handoverName} (${handoverPhone})`,
  );

  return NextResponse.json({ ok: true });
}

