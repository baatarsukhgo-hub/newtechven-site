import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId, newPublicToken } from "@/lib/tokens";
import { sendEmail } from "@/lib/notifications/email";
import { requestReceivedEmail } from "@/lib/notifications/templates";

export const runtime = "nodejs";

const MAX_ITEMS = 30;

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function asPositiveInt(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return Math.trunc(parsed);
  }
  return null;
}

export async function POST(request: Request) {
  const db = getDb();
  const now = new Date().toISOString();

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Буруу хүсэлт байна." }, { status: 400 });
  }
  const payload = body as Record<string, unknown>;

  const companyName = clampString(payload.companyName, 160);
  const contactName = clampString(payload.contactName, 120);
  const phone = clampString(payload.phone, 40);
  const email = clampString(payload.email, 200);
  const address = clampString(payload.address, 240);
  const note = clampString(payload.note, 2000);

  const items = Array.isArray(payload.items) ? (payload.items as unknown[]) : null;
  if (!items || items.length === 0) {
    return NextResponse.json({ ok: false, error: "Хүсэлтийн мөр нэмнэ үү." }, { status: 400 });
  }
  if (items.length > MAX_ITEMS) {
    return NextResponse.json({ ok: false, error: "Хэт олон мөр байна." }, { status: 400 });
  }

  if (typeof contactName !== "string" || contactName.length < 2) {
    return NextResponse.json({ ok: false, error: "Холбоо барих хүний нэр оруулна уу." }, { status: 400 });
  }
  if (typeof phone !== "string" || phone.length < 6) {
    return NextResponse.json({ ok: false, error: "Утасны дугаараа зөв оруулна уу." }, { status: 400 });
  }
  if (typeof email !== "string" || !isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Имэйл хаяг буруу байна." }, { status: 400 });
  }

  const orderId = newId("ord");
  const orderToken = newPublicToken();

  const status: OrderStatus = "UNDER_FACTORY_REVIEW";

  const insertCustomer = db.prepare(
    "INSERT INTO customers (id, company_name, contact_name, phone, email, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const customerId = newId("cus");
  insertCustomer.run(
    customerId,
    companyName ? companyName : null,
    contactName,
    phone,
    email ? email : null,
    address ? address : null,
    now,
    now,
  );

  db.prepare(
    "INSERT INTO orders (id, public_token, type, status, customer_id, customer_company_name, customer_contact_name, customer_phone, customer_email, customer_address, customer_note, created_at, updated_at) VALUES (?, ?, 'RECT', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(
    orderId,
    orderToken,
    status,
    customerId,
    companyName ? companyName : null,
    contactName,
    phone,
    email ? email : null,
    address ? address : null,
    note ? note : null,
    now,
    now,
  );

  const insertItem = db.prepare(
    `INSERT INTO order_items (
      id, order_id, sort_order, item_type, pricing_mode,
      rect_type, width_mm, height_mm, length_mm, thickness_mm, material, insulated,
      qty, unit, item_note,
      created_at
    ) VALUES (?, ?, ?, 'RECT_ITEM', 'MANUAL', ?, ?, ?, ?, ?, ?, ?, ?, 'ш', ?, ?)`,
  );

  for (let index = 0; index < items.length; index++) {
    const row = (items[index] ?? {}) as Record<string, unknown>;
    const rectType = clampString(row.rectType, 80);
    const width = asPositiveInt(row.widthMm);
    const height = asPositiveInt(row.heightMm);
    const length = asPositiveInt(row.lengthMm);
    const thicknessRaw = row.thicknessMm;
    const thickness = typeof thicknessRaw === "number" ? thicknessRaw : Number(thicknessRaw);
    const material = clampString(row.material, 80);
    const insulated = row.insulated ? 1 : 0;
    const qty = asPositiveInt(row.qty);
    const itemNote = clampString(row.note, 800);

    if (!rectType) {
      return NextResponse.json({ ok: false, error: "Төрөл сонгоно уу." }, { status: 400 });
    }
    if (!width || !height || !length) {
      return NextResponse.json({ ok: false, error: "Өргөн/өндөр/урт оруулна уу." }, { status: 400 });
    }
    if (!qty || qty <= 0) {
      return NextResponse.json({ ok: false, error: "Тоо ширхэг зөв оруулна уу." }, { status: 400 });
    }

    insertItem.run(
      newId("item"),
      orderId,
      index,
      rectType,
      width,
      height,
      length,
      Number.isFinite(thickness) ? thickness : null,
      material ? material : null,
      insulated,
      qty,
      itemNote ? itemNote : null,
      now,
    );
  }

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, NULL, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, status, "system", now, "Харилцагч үнийн хүсэлт илгээлээ (дөрвөлжин).");

  if (email) {
    const payload = requestReceivedEmail({ orderToken, orderTypeLabel: "дөрвөлжин хоолой" });
    await sendEmail({ to: email, subject: payload.subject, html: payload.html });
  }

  return NextResponse.json({ ok: true, orderToken });
}
