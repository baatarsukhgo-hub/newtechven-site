import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatMnt, isOrderStatus, type OrderStatus, type OrderType } from "@/lib/domain";
import { StatusBadge } from "../_components/StatusBadge";
import { getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

function asString(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export default async function AdminOrdersPage(props: {
  searchParams?: {
    status?: string;
    type?: string;
    q?: string;
    phone?: string;
    from?: string;
    to?: string;
    quote?: string; // sent | not_sent | ""
    invoice?: string; // sent | not_sent | ""
  };
}) {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "orders.read")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const db = getDb();

  const status = asString(props.searchParams?.status);
  const type = asString(props.searchParams?.type);
  const q = asString(props.searchParams?.q);
  const phone = asString(props.searchParams?.phone);
  const from = asString(props.searchParams?.from);
  const to = asString(props.searchParams?.to);
  const quote = asString(props.searchParams?.quote);
  const invoice = asString(props.searchParams?.invoice);

  const filters: string[] = [];
  const params: Array<string | number> = [];

  if (status) {
    filters.push("o.status = ?");
    params.push(status);
  }

  if (type) {
    filters.push("o.type = ?");
    params.push(type);
  }

  if (q) {
    filters.push(
      "(o.customer_contact_name LIKE ? OR o.customer_company_name LIKE ? OR o.customer_phone LIKE ? OR o.customer_email LIKE ? OR o.id LIKE ?)",
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }

  if (phone) {
    filters.push("o.customer_phone LIKE ?");
    params.push(`%${phone}%`);
  }

  if (from && isIsoDate(from)) {
    filters.push("substr(o.created_at, 1, 10) >= ?");
    params.push(from);
  }

  if (to && isIsoDate(to)) {
    filters.push("substr(o.created_at, 1, 10) <= ?");
    params.push(to);
  }

  if (quote === "sent") {
    filters.push(
      "EXISTS (SELECT 1 FROM order_status_logs l WHERE l.order_id = o.id AND l.new_status = 'WAITING_CUSTOMER_APPROVAL')",
    );
  } else if (quote === "not_sent") {
    filters.push(
      "NOT EXISTS (SELECT 1 FROM order_status_logs l WHERE l.order_id = o.id AND l.new_status = 'WAITING_CUSTOMER_APPROVAL')",
    );
  }

  if (invoice === "sent") {
    filters.push("EXISTS (SELECT 1 FROM invoices i WHERE i.order_id = o.id)");
  } else if (invoice === "not_sent") {
    filters.push("NOT EXISTS (SELECT 1 FROM invoices i WHERE i.order_id = o.id)");
  }

  const where = filters.length ? "WHERE " + filters.join(" AND ") : "";

  const rows = db
    .prepare(
      `
SELECT
  o.id,
  o.type,
  o.status,
  o.customer_company_name as companyName,
  o.customer_contact_name as contactName,
  o.customer_phone as phone,
  o.customer_email as email,
  o.created_at as createdAt,
  o.updated_at as updatedAt,
  (
    SELECT q.total_mnt
    FROM quotes q
    WHERE q.order_id = o.id AND q.kind = 'CONFIRMED'
    ORDER BY q.created_at DESC
    LIMIT 1
  ) as confirmedTotalMnt,
  (
    SELECT q.total_mnt
    FROM quotes q
    WHERE q.order_id = o.id AND q.kind = 'PRELIMINARY'
    ORDER BY q.created_at DESC
    LIMIT 1
  ) as preliminaryTotalMnt,
  (
    SELECT q.public_token
    FROM quotes q
    WHERE q.order_id = o.id
    ORDER BY q.created_at DESC
    LIMIT 1
  ) as latestQuoteToken,
  (
    SELECT i.public_token
    FROM invoices i
    WHERE i.order_id = o.id
    ORDER BY i.created_at DESC
    LIMIT 1
  ) as latestInvoiceToken
FROM orders o
${where}
ORDER BY o.created_at DESC
LIMIT 200
    `,
    )
    .all(...params) as Array<{
    id: string;
    type: OrderType;
    status: OrderStatus;
    companyName: string | null;
    contactName: string;
    phone: string;
    email: string | null;
    createdAt: string;
    updatedAt: string;
    confirmedTotalMnt: number | null;
    preliminaryTotalMnt: number | null;
    latestQuoteToken: string | null;
    latestInvoiceToken: string | null;
  }>;

  const statusOptions = [
    "",
    "NEW_REQUEST",
    "PRELIMINARY_QUOTE",
    "UNDER_FACTORY_REVIEW",
    "QUOTE_CONFIRMED",
    "WAITING_CUSTOMER_APPROVAL",
    "APPROVED_BY_CUSTOMER",
    "APPROVED_BY_STAFF",
    "INVOICE_SENT",
    "WAITING_PAYMENT",
    "IN_PRODUCTION",
    "READY_FOR_PICKUP",
    "RELEASED_FROM_FACTORY",
    "HANDOVER_COMPLETED",
    "CLOSED",
    "REJECTED",
    "CANCELLED",
  ] as const;

  const typeOptions = ["", "ROUND", "RECT"] as const;

  return (
    <section className="grid gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Захиалгууд</h1>
          <p className="mt-1 text-sm text-slate-600">Сүүлийн 200 бичлэг.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/prices"
            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Үнэ
          </Link>
        </div>
      </div>

      <form className="grid gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm shadow-slate-900/5 md:grid-cols-12">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Төлөв</label>
          <select
            name="status"
            defaultValue={status}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s ? s : "Бүгд"}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Төрөл</label>
          <select
            name="type"
            defaultValue={type}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t ? t : "Бүгд"}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Огноо (эхлэх)</label>
          <input
            name="from"
            defaultValue={from}
            placeholder="2026-04-01"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Огноо (дуусах)</label>
          <input
            name="to"
            defaultValue={to}
            placeholder="2026-04-30"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Quote</label>
          <select
            name="quote"
            defaultValue={quote}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            <option value="">Бүгд</option>
            <option value="sent">Илгээгдсэн</option>
            <option value="not_sent">Илгээгдээгүй</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Invoice</label>
          <select
            name="invoice"
            defaultValue={invoice}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            <option value="">Бүгд</option>
            <option value="sent">Илгээгдсэн</option>
            <option value="not_sent">Илгээгдээгүй</option>
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Хайлт (нэр, байгууллага, имэйл, ID)</label>
          <input
            name="q"
            defaultValue={q}
            placeholder="Ж: Баяраа, 9919..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-3">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Утас</label>
          <input
            name="phone"
            defaultValue={phone}
            placeholder="Ж: 9919"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">&nbsp;</label>
          <button
            type="submit"
            className="w-full rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Шүүх
          </button>
        </div>
      </form>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">Илэрц олдсонгүй.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Захиалга</th>
                  <th className="px-4 py-3">Огноо</th>
                  <th className="px-4 py-3">Төрөл</th>
                  <th className="px-4 py-3">Төлөв</th>
                  <th className="px-4 py-3">Харилцагч</th>
                  <th className="px-4 py-3">Нийт дүн</th>
                  <th className="px-4 py-3">Линк</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const total =
                    row.confirmedTotalMnt !== null
                      ? row.confirmedTotalMnt
                      : row.preliminaryTotalMnt !== null
                        ? row.preliminaryTotalMnt
                        : null;
                  const statusOk = isOrderStatus(row.status);
                  return (
                    <tr key={row.id} className="align-top">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                        <Link className="text-blue-700 hover:text-blue-600" href={`/admin/orders/${row.id}`}>
                          {row.id}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        <div className="grid gap-1">
                          <span>{formatDateTime(row.createdAt)}</span>
                          <span className="text-xs text-slate-400">Сүүлд: {formatDateTime(row.updatedAt)}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.type === "ROUND" ? "Бөөрөнхий" : "Дөрвөлжин"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {statusOk ? <StatusBadge status={row.status} /> : <span className="text-slate-700">{row.status}</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <div className="grid gap-1">
                          <p className="font-semibold text-slate-900">
                            {row.companyName ? row.companyName + " · " : ""}
                            {row.contactName}
                          </p>
                          <p className="text-slate-600">{row.phone}</p>
                          {row.email ? <p className="text-slate-600">{row.email}</p> : null}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {total !== null ? formatMnt(Number(total)) : "-"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        <div className="grid gap-2">
                          {row.latestQuoteToken ? (
                            <Link href={`/quote/${row.latestQuoteToken}`} className="font-semibold text-blue-700 hover:text-blue-600">
                              Quote →
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">Quote -</span>
                          )}
                          {row.latestInvoiceToken ? (
                            <Link href={`/invoice/${row.latestInvoiceToken}`} className="font-semibold text-blue-700 hover:text-blue-600">
                              Invoice →
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">Invoice -</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

