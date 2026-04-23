import Link from "next/link";
import { getDb } from "@/lib/db";
import { can, getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";
import { CustomerNoteEditor } from "./CustomerNoteEditor";

export const dynamic = "force-dynamic";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

export default async function AdminCustomerDetailPage(props: { params: Promise<{ id: string }> }) {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "orders.read")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const { id } = await props.params;
  const db = getDb();

  const customer = db
    .prepare(
      `SELECT
        id,
        company_name as companyName,
        contact_name as contactName,
        phone,
        email,
        address,
        internal_note as internalNote,
        created_at as createdAt,
        updated_at as updatedAt
      FROM customers
      WHERE id = ?
      LIMIT 1`,
    )
    .get(id) as
    | {
        id: string;
        companyName: string | null;
        contactName: string;
        phone: string;
        email: string | null;
        address: string | null;
        internalNote: string | null;
        createdAt: string;
        updatedAt: string;
      }
    | undefined;

  if (!customer) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Харилцагч олдсонгүй.
      </section>
    );
  }

  const orders = db
    .prepare(
      `SELECT id, type, status, created_at as createdAt
       FROM orders
       WHERE customer_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
    )
    .all(id) as Array<{ id: string; type: string; status: string; createdAt: string }>;

  const canEdit = principal ? can(principal.role, "customers.manage") : false;

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/customers" className="text-sm font-semibold text-blue-700 hover:text-blue-600">
              ← Харилцагчид
            </Link>
            <span className="text-xs text-slate-400">/</span>
            <p className="text-xs text-slate-500">{customer.id}</p>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900 sm:text-3xl">{customer.contactName}</h1>
          <p className="mt-1 text-sm text-slate-600">{customer.companyName ?? "-"}</p>
        </div>
        <Link className="text-sm font-semibold text-blue-700 hover:text-blue-600" href="/admin/orders">
          Захиалга руу →
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Мэдээлэл</h2>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Утас</p>
                <p className="mt-1 text-slate-700">{customer.phone}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Имэйл</p>
                <p className="mt-1 text-slate-700">{customer.email ?? "-"}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Хаяг</p>
                <p className="mt-1 text-slate-700">{customer.address ?? "-"}</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">Үүсгэсэн: {formatDateTime(customer.createdAt)} · Сүүлд шинэчлэл: {formatDateTime(customer.updatedAt)}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Захиалгын түүх</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Захиалга</th>
                    <th className="px-3 py-2">Огноо</th>
                    <th className="px-3 py-2">Төрөл</th>
                    <th className="px-3 py-2">Төлөв</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-sm text-slate-600" colSpan={4}>
                        Захиалга олдсонгүй.
                      </td>
                    </tr>
                  ) : (
                    orders.map((o) => (
                      <tr key={o.id}>
                        <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">
                          <Link className="text-blue-700 hover:text-blue-600" href={`/admin/orders/${o.id}`}>
                            {o.id}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-600">{formatDateTime(o.createdAt)}</td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-700">{o.type}</td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-700">{o.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <h2 className="text-lg font-semibold text-slate-900">Дотоод тэмдэглэл</h2>
          <p className="mt-2 text-sm text-slate-600">customers.manage эрхтэй хэрэглэгч засах боломжтой.</p>
          <div className="mt-4">
            <CustomerNoteEditor customerId={customer.id} initialNote={customer.internalNote ?? ""} disabled={!canEdit} />
          </div>
        </div>
      </div>
    </section>
  );
}

