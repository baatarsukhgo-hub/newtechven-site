import Link from "next/link";
import { getDb } from "@/lib/db";
import { getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

export default async function AdminCustomersPage() {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "orders.read")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        c.id,
        c.company_name as companyName,
        c.contact_name as contactName,
        c.phone,
        c.email,
        c.created_at as createdAt,
        c.updated_at as updatedAt,
        (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) as orderCount,
        (SELECT MAX(created_at) FROM orders o WHERE o.customer_id = c.id) as lastOrderAt
      FROM customers c
      ORDER BY c.updated_at DESC
      LIMIT 200`,
    )
    .all() as Array<{
    id: string;
    companyName: string | null;
    contactName: string;
    phone: string;
    email: string | null;
    createdAt: string;
    updatedAt: string;
    orderCount: number;
    lastOrderAt: string | null;
  }>;

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Харилцагчид</h1>
          <p className="mt-1 text-sm text-slate-600">Сүүлийн 200 бичлэг.</p>
        </div>
        <Link className="text-sm font-semibold text-blue-700 hover:text-blue-600" href="/admin/orders">
          Захиалга руу →
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Нэр</th>
                <th className="px-4 py-3">Байгууллага</th>
                <th className="px-4 py-3">Утас</th>
                <th className="px-4 py-3">Имэйл</th>
                <th className="px-4 py-3">Захиалга</th>
                <th className="px-4 py-3">Сүүлийн захиалга</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-600" colSpan={6}>
                    Илэрц олдсонгүй.
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link className="text-blue-700 hover:text-blue-600" href={`/admin/customers/${c.id}`}>
                        {c.contactName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{c.companyName ?? "-"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{c.phone}</td>
                    <td className="px-4 py-3 text-slate-700">{c.email ?? "-"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{Number(c.orderCount) || 0}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{c.lastOrderAt ? formatDateTime(c.lastOrderAt) : "-"}</td>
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

