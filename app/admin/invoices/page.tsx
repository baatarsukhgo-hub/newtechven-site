import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatMnt } from "@/lib/domain";
import { getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

export default async function AdminInvoicesPage() {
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
        i.id,
        i.public_token as token,
        i.invoice_no as invoiceNo,
        i.amount_mnt as amountMnt,
        i.created_at as createdAt,
        i.sent_at as sentAt,
        o.id as orderId,
        o.customer_contact_name as contactName,
        o.customer_company_name as companyName
      FROM invoices i
      JOIN orders o ON o.id = i.order_id
      ORDER BY i.created_at DESC
      LIMIT 200`,
    )
    .all() as Array<{
    id: string;
    token: string;
    invoiceNo: string;
    amountMnt: number;
    createdAt: string;
    sentAt: string | null;
    orderId: string;
    contactName: string;
    companyName: string | null;
  }>;

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Нэхэмжлэл</h1>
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
                <th className="px-4 py-3">Нэхэмжлэл</th>
                <th className="px-4 py-3">Захиалга</th>
                <th className="px-4 py-3">Харилцагч</th>
                <th className="px-4 py-3">Дүн</th>
                <th className="px-4 py-3">Огноо</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-600" colSpan={5}>
                    Илэрц олдсонгүй.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link className="text-blue-700 hover:text-blue-600" href={`/invoice/${r.token}`}>
                        {r.invoiceNo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link className="text-blue-700 hover:text-blue-600" href={`/admin/orders/${r.orderId}`}>
                        {r.orderId}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {r.companyName ? `${r.companyName} · ` : ""}
                      {r.contactName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{formatMnt(Number(r.amountMnt))}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(r.createdAt)}</td>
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

