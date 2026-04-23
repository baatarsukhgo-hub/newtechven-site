import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/domain";
import { newId, newPublicToken } from "@/lib/tokens";
import { sendOrderEmail } from "@/lib/notifications/orderEmail";
import { requestReceivedEmail } from "@/lib/notifications/templates";
import {
  allowedSubtypes,
  displayName,
  productGroupForType,
  productTypeLabel,
  requiredSubtype,
  type ProductType,
  type Subtype,
} from "@/lib/roundPricing";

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

function asPositiveNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function isProductType(value: string): value is ProductType {
  return (
    value === "PIPE" ||
    value === "ELBOW_90" ||
    value === "ELBOW_45" ||
    value === "TEE" ||
    value === "CROSS" ||
    value === "REDUCER" ||
    value === "TEE_CAP" ||
    value === "TRANSITION" ||
    value === "CONNECTOR" ||
    value === "END_CAP" ||
    value === "CLAMP" ||
    value === "HAT"
  );
}

function isSubtype(value: string): value is Subtype {
  return value === "PLUS" || value === "Y" || value === "CH" || value === "TY";
}

export async function POST(request: Request) {
  const db = getDb();
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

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
    return NextResponse.json({ ok: false, error: "Захиалгын мөр нэмнэ үү." }, { status: 400 });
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
  const quoteId = newId("qte");
  const quoteToken = newPublicToken();

  const priceStmt = db.prepare(
    `
SELECT unit_price_mnt as unitPriceMnt
FROM price_table
WHERE is_active = 1
  AND effective_from <= ?
  AND product_group = ?
  AND product_type = ?
  AND size = ?
  AND ( (? IS NULL AND subtype IS NULL) OR subtype = ? )
ORDER BY effective_from DESC
LIMIT 1
    `,
  );

  let subtotalMnt = 0;
  const normalizedItems: Array<{
    id: string;
    sortOrder: number;
    productGroup: string;
    type: ProductType;
    subtype: Subtype | null;
    size: number;
    qty: number;
    unitPriceMnt: number;
    lineTotalMnt: number;
    displayName: string;
  }> = [];

  for (let index = 0; index < items.length; index++) {
    const row = (items[index] ?? {}) as Record<string, unknown>;
    const typeRaw = clampString(row.productType, 40);
    const subtypeRaw = clampString(row.subtype, 20);
    const sizeRaw = asPositiveNumber(row.size);
    const qty = asPositiveNumber(row.qty);

    if (!typeRaw || !isProductType(typeRaw)) {
      return NextResponse.json({ ok: false, error: "Бүтээгдэхүүний төрөл буруу байна." }, { status: 400 });
    }

    const type = typeRaw;
    const requiresSub = requiredSubtype(type);
    const subtype = subtypeRaw && isSubtype(subtypeRaw) ? (subtypeRaw as Subtype) : null;
    if (requiresSub) {
      const allowed = allowedSubtypes(type);
      if (!subtype || !allowed.includes(subtype)) {
        return NextResponse.json({ ok: false, error: "Хэлбэр / дэд төрөл сонгоно уу." }, { status: 400 });
      }
    }

    const size = sizeRaw ? Math.trunc(sizeRaw) : null;
    if (!size || size <= 0) {
      return NextResponse.json({ ok: false, error: "Хэмжээ буруу байна." }, { status: 400 });
    }
    if (!qty || qty <= 0) {
      return NextResponse.json({ ok: false, error: "Тоо ширхэг зөв оруулна уу." }, { status: 400 });
    }

    const productGroup = productGroupForType(type);
    const subtypeKey = requiresSub ? subtype : null;
    const priceRow = priceStmt.get(today, productGroup, type, size, subtypeKey, subtypeKey) as { unitPriceMnt: number } | undefined;
    if (!priceRow) {
      return NextResponse.json(
        { ok: false, error: `Үнийн хүснэгтээс олдсонгүй: ${productTypeLabel(type)}${subtypeKey ? ` ${subtypeKey}` : ""} Ø${size}` },
        { status: 400 },
      );
    }

    const unitPriceMnt = Number(priceRow.unitPriceMnt);
    const lineTotalMnt = Math.round(qty * unitPriceMnt);
    subtotalMnt += lineTotalMnt;

    normalizedItems.push({
      id: newId("item"),
      sortOrder: index,
      productGroup,
      type,
      subtype: subtypeKey,
      size,
      qty,
      unitPriceMnt,
      lineTotalMnt,
      displayName: displayName({ type, subtype: subtypeKey, size }),
    });
  }

  const status: OrderStatus = "UNDER_FACTORY_REVIEW";

  const customerId = newId("cus");
  db.prepare(
    "INSERT INTO customers (id, company_name, contact_name, phone, email, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(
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
    "INSERT INTO orders (id, public_token, type, status, customer_id, customer_company_name, customer_contact_name, customer_phone, customer_email, customer_address, customer_note, created_at, updated_at) VALUES (?, ?, 'ROUND', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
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
      category_name, product_name,
      diameter_mm, qty, unit,
      unit_price_mnt, line_total_mnt,
      product_type_snapshot, subtype_snapshot, size_snapshot, display_name_snapshot,
      preliminary_unit_price_mnt, preliminary_line_total_mnt,
      created_at
    ) VALUES (?, ?, ?, 'ROUND_ITEM', 'AUTO', ?, ?, ?, ?, 'ш', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  for (const item of normalizedItems) {
    insertItem.run(
      item.id,
      orderId,
      item.sortOrder,
      productTypeLabel(item.type),
      item.displayName,
      item.size,
      item.qty,
      item.unitPriceMnt,
      item.lineTotalMnt,
      item.type,
      item.subtype,
      item.size,
      item.displayName,
      item.unitPriceMnt,
      item.lineTotalMnt,
      now,
    );
  }

  db.prepare(
    "INSERT INTO quotes (id, order_id, public_token, kind, subtotal_mnt, total_mnt, created_at) VALUES (?, ?, ?, 'PRELIMINARY', ?, ?, ?)",
  ).run(quoteId, orderId, quoteToken, subtotalMnt, subtotalMnt, now);

  db.prepare(
    "INSERT INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, NULL, ?, ?, ?, ?)",
  ).run(newId("log"), orderId, status, "system", now, "Харилцагч захиалга илгээсэн (бөөрөнхий).");

  if (email) {
    const emailPayload = requestReceivedEmail({ orderToken, orderTypeLabel: "бөөрөнхий хоолой" });
    await sendOrderEmail({ orderId, to: email, subject: emailPayload.subject, html: emailPayload.html });
  }

  return NextResponse.json({ ok: true, quoteToken, orderToken });
}
