import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdminPermission, actor } from "@/lib/adminApi";
import { newId } from "@/lib/tokens";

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
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = requireAdminPermission(request, "products.manage");
  if (!guard.ok) return guard.response;

  const { id } = await ctx.params;
  const db = getDb();
  const now = new Date().toISOString();
  const actorName = actor(guard.principal);

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Буруу хүсэлт байна." }, { status: 400 });
  }

  const name = clampString((body as { name?: unknown }).name, 200);
  const slug = clampString((body as { slug?: unknown }).slug, 200);
  const categoryId = clampString((body as { categoryId?: unknown }).categoryId, 200);
  const code = clampString((body as { code?: unknown }).code, 80);
  const productType = clampString((body as { productType?: unknown }).productType, 40);
  const unit = clampString((body as { unit?: unknown }).unit, 20);
  const description = clampString((body as { description?: unknown }).description, 2000);
  const sortOrderRaw = asNumber((body as { sortOrder?: unknown }).sortOrder);
  const active = Boolean((body as { active?: unknown }).active);

  if (!name || !slug || !categoryId) {
    return NextResponse.json({ ok: false, error: "name/slug/categoryId шаардлагатай." }, { status: 400 });
  }
  const sortOrder = sortOrderRaw ? Math.trunc(sortOrderRaw) : 0;

  const exists = db.prepare("SELECT id FROM products WHERE id = ?").get(id) as { id: string } | undefined;
  if (!exists) return NextResponse.json({ ok: false, error: "Бүтээгдэхүүн олдсонгүй." }, { status: 404 });

  const cat = db.prepare("SELECT id FROM product_categories WHERE id = ?").get(categoryId) as { id: string } | undefined;
  if (!cat) return NextResponse.json({ ok: false, error: "Ангилал олдсонгүй." }, { status: 400 });

  try {
    db.prepare(
      "UPDATE products SET category_id = ?, name = ?, slug = ?, code = ?, product_type = ?, unit = ?, sort_order = ?, description = ?, active = ?, updated_at = ? WHERE id = ?",
    ).run(
      categoryId,
      name,
      slug,
      code ? code : null,
      productType ? productType : null,
      unit ? unit : null,
      sortOrder,
      description ? description : null,
      active ? 1 : 0,
      now,
      id,
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Slug давхцаж байна." }, { status: 409 });
  }

  db.prepare(
    "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(newId("audit"), "products", "update_product", actorName, now, JSON.stringify({ productId: id }));

  return NextResponse.json({ ok: true });
}

