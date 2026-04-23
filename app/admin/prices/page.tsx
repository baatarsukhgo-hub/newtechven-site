import { getDb } from "@/lib/db";
import { getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";
import { PriceTableActions } from "./PriceTableActions";
import { PriceTableQuickAdd } from "./PriceTableQuickAdd";
import { PriceTableBulkAdd } from "./PriceTableBulkAdd";
import { productTypeLabel, subtypeLabel, type ProductType, type Subtype } from "@/lib/roundPricing";

export const dynamic = "force-dynamic";

function asString(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
}

const PRODUCT_TYPES: ProductType[] = [
  "PIPE",
  "ELBOW_90",
  "ELBOW_45",
  "TEE",
  "CROSS",
  "REDUCER",
  "TEE_CAP",
  "TRANSITION",
  "CONNECTOR",
  "END_CAP",
  "CLAMP",
  "HAT",
];

const SUBTYPES: Subtype[] = ["PLUS", "Y", "CH", "TY"];

export default async function AdminPricesPage(props: {
  searchParams?:
    | {
        productType?: string;
        subtype?: string;
        size?: string;
        q?: string;
      }
    | Promise<{
        productType?: string;
        subtype?: string;
        size?: string;
        q?: string;
      }>;
}) {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "prices.manage")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const db = getDb();
  const sp = await Promise.resolve(props.searchParams ?? {});
  const productType = asString((sp as any).productType);
  const subtype = asString((sp as any).subtype);
  const size = asString((sp as any).size);
  const q = asString((sp as any).q);

  const filters: string[] = ["is_active = 1"];
  const params: Array<string | number> = [];

  if (productType) {
    filters.push("product_type = ?");
    params.push(productType);
  }
  if (subtype) {
    if (subtype === "__NULL__") {
      filters.push("subtype IS NULL");
    } else {
      filters.push("subtype = ?");
      params.push(subtype);
    }
  }
  if (size) {
    const s = Number(size);
    if (Number.isFinite(s) && s > 0) {
      filters.push("size = ?");
      params.push(Math.trunc(s));
    }
  }
  if (q) {
    filters.push("(note LIKE ? OR product_type LIKE ? OR COALESCE(subtype, '') LIKE ? OR CAST(size as TEXT) LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const where = filters.length ? "WHERE " + filters.join(" AND ") : "";

  const rows = db
    .prepare(
      `SELECT
         id,
         product_group as productGroup,
         product_type as productType,
         subtype,
         size,
         unit_price_mnt as unitPriceMnt,
         effective_from as effectiveFrom,
         note
       FROM price_table
       ${where}
       ORDER BY product_type ASC, subtype ASC, size ASC, effective_from DESC`,
    )
    .all(...params) as Array<{
    id: string;
    productGroup: string;
    productType: string;
    subtype: string | null;
    size: number;
    unitPriceMnt: number;
    effectiveFrom: string;
    note: string | null;
  }>;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Үнэ (price_table)</h1>
        <p className="mt-1 text-sm text-slate-600">product_group + product_type + subtype + size түлхүүрээр үнэ удирдана.</p>
      </div>

      <form className="grid gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm shadow-slate-900/5 md:grid-cols-12">
        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Бүтээгдэхүүний төрөл</label>
          <select
            name="productType"
            defaultValue={productType}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            <option value="">Бүгд</option>
            {PRODUCT_TYPES.map((t) => (
              <option key={t} value={t}>
                {productTypeLabel(t)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Дэд төрөл</label>
          <select
            name="subtype"
            defaultValue={subtype}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            <option value="">Бүгд</option>
            <option value="__NULL__">(байхгүй)</option>
            {SUBTYPES.map((s) => (
              <option key={s} value={s}>
                {subtypeLabel(s)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Size</label>
          <input
            name="size"
            defaultValue={size}
            placeholder="Ж: 200"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-3">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Хайлт</label>
          <input
            name="q"
            defaultValue={q}
            placeholder="note/type/subtype/size"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-1">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">&nbsp;</label>
          <button
            type="submit"
            className="w-full rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Шүүх
          </button>
        </div>
      </form>

      <PriceTableQuickAdd
        productTypes={PRODUCT_TYPES.map((t) => ({ value: t, label: productTypeLabel(t) }))}
        subtypeOptions={SUBTYPES.map((s) => ({ value: s, label: subtypeLabel(s) }))}
        defaultEffectiveFrom={today}
      />

      <PriceTableBulkAdd
        productTypes={PRODUCT_TYPES.map((t) => ({ value: t, label: productTypeLabel(t) }))}
        subtypeOptions={SUBTYPES.map((s) => ({ value: s, label: subtypeLabel(s) }))}
        defaultEffectiveFrom={today}
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3 py-3">Key</th>
                <th className="px-3 py-3">Үнэ</th>
                <th className="px-3 py-3">Effective</th>
                <th className="px-3 py-3">Note</th>
                <th className="px-3 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td className="px-3 py-4 text-sm text-slate-600" colSpan={5}>
                    Илэрц олдсонгүй.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="px-3 py-3 text-slate-700">
                      <p className="font-semibold text-slate-900">
                        {r.productGroup} · {r.productType}
                        {r.subtype ? ` · ${r.subtype}` : ""} · Ø{r.size}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">{Number(r.unitPriceMnt).toLocaleString("mn-MN")} ₮</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">{r.effectiveFrom}</td>
                    <td className="px-3 py-3 text-slate-700">{r.note ?? "-"}</td>
                    <td className="px-3 py-3 text-right">
                      <PriceTableActions row={r} />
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
