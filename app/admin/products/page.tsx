import { getDb } from "@/lib/db";
import { can, getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";
import { ProductQuickAdd } from "./ProductQuickAdd";
import { ProductRowEditor } from "./ProductRowEditor";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "orders.read")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const db = getDb();
  const categories = db
    .prepare("SELECT id, name FROM product_categories ORDER BY name ASC")
    .all() as Array<{ id: string; name: string }>;

  const products = db
    .prepare(
      `SELECT
        p.id,
        p.category_id as categoryId,
        c.name as categoryName,
        p.name,
        p.slug,
        p.code,
        p.product_type as productType,
        p.unit,
        p.sort_order as sortOrder,
        p.description,
        p.active
      FROM products p
      JOIN product_categories c ON c.id = p.category_id
      ORDER BY c.name ASC, p.sort_order ASC, p.name ASC
      LIMIT 500`,
    )
    .all() as Array<{
    id: string;
    categoryId: string;
    categoryName: string;
    name: string;
    slug: string;
    code: string | null;
    productType: string | null;
    unit: string | null;
    sortOrder: number;
    description: string | null;
    active: number;
  }>;

  const canManage = principal ? can(principal.role, "products.manage") : false;

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Бүтээгдэхүүн (Products)</h1>
        <p className="mt-1 text-sm text-slate-600">
          Энэ MVP дээр `products` хүснэгтийг ашиглан дотоод жагсаалт удирдана. `products.manage` эрхтэй хэрэглэгч засах боломжтой.
        </p>
      </div>

      {canManage ? <ProductQuickAdd categories={categories} /> : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Нэр</th>
                <th className="px-4 py-3">Ангилал</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Идэвхтэй</th>
                <th className="px-4 py-3 text-right">Засвар</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-600" colSpan={5}>
                    Илэрц олдсонгүй.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="align-top">
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-slate-700">{p.categoryName}</td>
                    <td className="px-4 py-3 text-slate-700">{p.slug}</td>
                    <td className="px-4 py-3 text-slate-700">{p.active ? "Тийм" : "Үгүй"}</td>
                    <td className="px-4 py-3 text-right">
                      <ProductRowEditor product={p} categories={categories} disabled={!canManage} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

