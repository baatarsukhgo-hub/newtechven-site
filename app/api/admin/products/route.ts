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

export async function POST(request: Request) {
  const guard = requireAdminPermission(request, "products.manage");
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

  const categoryId = clampString((body as { categoryId?: unknown }).categoryId, 200);
  const name = clampString((body as { name?: unknown }).name, 200);
  const slug = clampString((body as { slug?: unknown }).slug, 200);

  if (!categoryId || !name || !slug) {
    return NextResponse.json({ ok: false, error: "categoryId/name/slug шаардлагатай." }, { status: 400 });
  }

  const cat = db.prepare("SELECT id FROM product_categories WHERE id = ?").get(categoryId) as { id: string } | undefined;
  if (!cat) return NextResponse.json({ ok: false, error: "Ангилал олдсонгүй." }, { status: 400 });

  const id = newId("prd");
  try {
    db.prepare(
      "INSERT INTO products (id, category_id, name, slug, active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)",
    ).run(id, categoryId, name, slug, now, now);
  } catch {
    return NextResponse.json({ ok: false, error: "Slug давхцаж байна." }, { status: 409 });
  }

  db.prepare(
    "INSERT INTO audit_logs (id, scope, action, actor, created_at, metadata_json) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(newId("audit"), "products", "create_product", actorName, now, JSON.stringify({ productId: id }));

  return NextResponse.json({ ok: true });
}

