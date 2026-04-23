import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { newId } from "@/lib/tokens";
import { requireAdminPermission, actor } from "@/lib/adminApi";

export const runtime = "nodejs";

function clampString(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/[,\s]/g, ""));
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isProductType(value: string) {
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

function isSubtype(value: string) {
  return value === "PLUS" || value === "Y" || value === "CH" || value === "TY";
}

export async function POST(request: Request) {
  const guard = requireAdminPermission(request, "prices.manage");
  if (!guard.ok) return guard.response;

  const db = getDb();
  const now = new Date().toISOString();
  const actorName = actor(guard.principal);

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Буруу хүсэлт байна." }, { status: 400 });
  }

  const action = clampString((body as { action?: unknown }).action, 40);
  if (!action) return NextResponse.json({ ok: false, error: "action шаардлагатай." }, { status: 400 });

  if (action === "create") {
    const productType = clampString((body as { productType?: unknown }).productType, 40);
    const subtypeRaw = clampString((body as { subtype?: unknown }).subtype, 20);
    let subtype = subtypeRaw ? subtypeRaw : null;
    const sizeRaw = asNumber((body as { size?: unknown }).size);
    const unitPriceRaw = asNumber((body as { unitPriceMnt?: unknown }).unitPriceMnt);
    const effectiveFrom = clampString((body as { effectiveFrom?: unknown }).effectiveFrom, 16);
    const note = clampString((body as { note?: unknown }).note, 2000);

    if (!productType || !isProductType(productType)) {
      return NextResponse.json({ ok: false, error: "product_type буруу байна." }, { status: 400 });
    }
    const productGroup = productType === "PIPE" ? "ROUND_DUCT" : "ROUND_FITTING";
    if (subtype && !isSubtype(subtype)) {
      return NextResponse.json({ ok: false, error: "Дэд төрөл (subtype) буруу байна." }, { status: 400 });
    }
    if (productType === "TEE") {
      if (!subtype || !(subtype === "PLUS" || subtype === "Y" || subtype === "TY")) {
        return NextResponse.json({ ok: false, error: "TEE төрлийн бараанд дэд төрөл заавал сонгоно (+, Y, T.Y)." }, { status: 400 });
      }
    } else if (productType === "CROSS") {
      if (!subtype || !(subtype === "PLUS" || subtype === "Y" || subtype === "CH" || subtype === "TY")) {
        return NextResponse.json({ ok: false, error: "CROSS төрлийн бараанд дэд төрөл заавал сонгоно (+, Y, Ч, T.Y)." }, { status: 400 });
      }
    } else {
      subtype = null;
    }
    const size = sizeRaw ? Math.trunc(sizeRaw) : null;
    if (!size || size <= 0) {
      return NextResponse.json({ ok: false, error: "size буруу байна." }, { status: 400 });
    }
    if (!unitPriceRaw || unitPriceRaw <= 0) {
      return NextResponse.json({ ok: false, error: "unit_price буруу байна." }, { status: 400 });
    }
    if (!effectiveFrom || !isIsoDate(effectiveFrom)) {
      return NextResponse.json({ ok: false, error: "effective_from буруу байна." }, { status: 400 });
    }

    try {
      db.prepare(
        "INSERT INTO price_table (id, product_group, product_type, subtype, size, unit_price_mnt, currency, effective_from, is_active, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'MNT', ?, 1, ?, ?, ?)",
      ).run(
        newId("pt"),
        productGroup,
        productType,
        subtype,
        size,
        Math.round(unitPriceRaw),
        effectiveFrom,
        note ? note : null,
        now,
        now,
      );
    } catch (e) {
      return NextResponse.json({ ok: false, error: "Ийм түлхүүртэй үнэ аль хэдийн бүртгэлтэй байна." }, { status: 409 });
    }

    db.prepare(
      "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(
      newId("audit"),
      "prices",
      "create_price",
      actorName,
      now,
      JSON.stringify({ productGroup, productType, subtype, size, unitPriceMnt: Math.round(unitPriceRaw), effectiveFrom }),
    );

    return NextResponse.json({ ok: true });
  }

  if (action === "bulk_create") {
    const productType = clampString((body as { productType?: unknown }).productType, 40);
    const subtypeRaw = clampString((body as { subtype?: unknown }).subtype, 20);
    let subtype = subtypeRaw ? subtypeRaw : null;
    const effectiveFrom = clampString((body as { effectiveFrom?: unknown }).effectiveFrom, 16);
    const note = clampString((body as { note?: unknown }).note, 2000);
    const itemsRaw = (body as { items?: unknown }).items;

    if (!productType || !isProductType(productType)) {
      return NextResponse.json({ ok: false, error: "product_type буруу байна." }, { status: 400 });
    }
    const productGroup = productType === "PIPE" ? "ROUND_DUCT" : "ROUND_FITTING";

    if (!effectiveFrom || !isIsoDate(effectiveFrom)) {
      return NextResponse.json({ ok: false, error: "effective_from буруу байна." }, { status: 400 });
    }

    if (subtype && !isSubtype(subtype)) {
      return NextResponse.json({ ok: false, error: "Дэд төрөл (subtype) буруу байна." }, { status: 400 });
    }
    if (productType === "TEE") {
      if (!subtype || !(subtype === "PLUS" || subtype === "Y" || subtype === "TY")) {
        return NextResponse.json({ ok: false, error: "TEE төрлийн бараанд дэд төрөл заавал сонгоно (+, Y, T.Y)." }, { status: 400 });
      }
    } else if (productType === "CROSS") {
      if (!subtype || !(subtype === "PLUS" || subtype === "Y" || subtype === "CH" || subtype === "TY")) {
        return NextResponse.json({ ok: false, error: "CROSS төрлийн бараанд дэд төрөл заавал сонгоно (+, Y, Ч, T.Y)." }, { status: 400 });
      }
    } else {
      subtype = null;
    }

    if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) {
      return NextResponse.json({ ok: false, error: "items шаардлагатай." }, { status: 400 });
    }

    const errors: Array<{ size: number; message: string }> = [];
    let inserted = 0;

    db.prepare("BEGIN").run();
    try {
      for (const item of itemsRaw) {
        const sizeRaw = asNumber((item as { size?: unknown }).size);
        const unitPriceRaw = asNumber((item as { unitPriceMnt?: unknown }).unitPriceMnt);
        const size = sizeRaw ? Math.trunc(sizeRaw) : null;
        if (!size || size <= 0) {
          errors.push({ size: Number(sizeRaw ?? 0), message: "size буруу байна." });
          continue;
        }
        if (!unitPriceRaw || unitPriceRaw <= 0) {
          errors.push({ size, message: "unit_price буруу байна." });
          continue;
        }

        try {
          db.prepare(
            "INSERT INTO price_table (id, product_group, product_type, subtype, size, unit_price_mnt, currency, effective_from, is_active, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'MNT', ?, 1, ?, ?, ?)",
          ).run(
            newId("pt"),
            productGroup,
            productType,
            subtype,
            size,
            Math.round(unitPriceRaw),
            effectiveFrom,
            note ? note : null,
            now,
            now,
          );
          inserted += 1;
        } catch {
          errors.push({ size, message: "Ижил түлхүүртэй үнэ аль хэдийн байна." });
        }
      }

      db.prepare("COMMIT").run();
    } catch {
      try {
        db.prepare("ROLLBACK").run();
      } catch {}
      return NextResponse.json({ ok: false, error: "Олон мөр оруулах үед алдаа гарлаа." }, { status: 400 });
    }

    db.prepare(
      "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(
      newId("audit"),
      "prices",
      "bulk_create_price",
      actorName,
      now,
      JSON.stringify({ productGroup, productType, subtype, effectiveFrom, inserted, failed: errors.length }),
    );

    return NextResponse.json({ ok: true, inserted, failed: errors.length, errors: errors.slice(0, 50) });
  }

  if (action === "update") {
    const id = clampString((body as { id?: unknown }).id, 200);
    const unitPriceRaw = asNumber((body as { unitPriceMnt?: unknown }).unitPriceMnt);
    const note = clampString((body as { note?: unknown }).note, 2000);
    if (!id) return NextResponse.json({ ok: false, error: "id шаардлагатай." }, { status: 400 });
    if (!unitPriceRaw || unitPriceRaw <= 0) return NextResponse.json({ ok: false, error: "Үнэ буруу байна." }, { status: 400 });

    const exists = db.prepare("SELECT id FROM price_table WHERE id = ? AND is_active = 1").get(id) as { id: string } | undefined;
    if (!exists) return NextResponse.json({ ok: false, error: "Үнэ олдсонгүй." }, { status: 404 });

    db.prepare("UPDATE price_table SET unit_price_mnt = ?, note = ?, updated_at = ? WHERE id = ?").run(
      Math.round(unitPriceRaw),
      note ? note : null,
      now,
      id,
    );

    db.prepare(
      "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(newId("audit"), "prices", "update_price", actorName, now, JSON.stringify({ id, unitPriceMnt: Math.round(unitPriceRaw) }));

    return NextResponse.json({ ok: true });
  }

  if (action === "deactivate") {
    const id = clampString((body as { id?: unknown }).id, 200);
    if (!id) return NextResponse.json({ ok: false, error: "id шаардлагатай." }, { status: 400 });

    const exists = db.prepare("SELECT id FROM price_table WHERE id = ? AND is_active = 1").get(id) as { id: string } | undefined;
    if (!exists) return NextResponse.json({ ok: false, error: "Үнэ олдсонгүй." }, { status: 404 });

    try {
      db.prepare("UPDATE price_table SET is_active = 0, updated_at = ? WHERE id = ?").run(now, id);
    } catch {
      return NextResponse.json({ ok: false, error: "Идэвхгүй болгоход алдаа гарлаа." }, { status: 400 });
    }

    db.prepare(
      "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(newId("audit"), "prices", "deactivate_price", actorName, now, JSON.stringify({ id }));

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "action буруу байна." }, { status: 400 });
}
