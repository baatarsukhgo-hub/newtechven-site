import Link from "next/link";
import { getDb } from "@/lib/db";
import { orderStatusLabel, type OrderStatus } from "@/lib/domain";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

export default async function OrderStatusPage(props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  const db = getDb();

  const order = db
    .prepare(
      `SELECT
        id,
        type,
        status,
        customer_company_name as companyName,
        customer_contact_name as contactName,
        created_at as createdAt
      FROM orders WHERE public_token = ?`,
    )
    .get(token) as
    | {
        id: string;
        type: "ROUND" | "RECT";
        status: OrderStatus;
        companyName: string | null;
        contactName: string;
        createdAt: string;
      }
    | undefined;

  if (!order) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Захиалга олдсонгүй.</p>
      </section>
    );
  }

  const latestQuote = db
    .prepare("SELECT public_token as token, kind, created_at as createdAt FROM quotes WHERE order_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(order.id) as { token: string; kind: string; createdAt: string } | undefined;

  const latestInvoice = db
    .prepare("SELECT public_token as token, invoice_no as invoiceNo, created_at as createdAt FROM invoices WHERE order_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(order.id) as { token: string; invoiceNo: string; createdAt: string } | undefined;

  const latestDispatch = db
    .prepare("SELECT public_token as token, doc_no as docNo, created_at as createdAt FROM dispatch_documents WHERE order_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(order.id) as { token: string; docNo: string; createdAt: string } | undefined;

  const logs = db
    .prepare("SELECT new_status as newStatus, changed_at as changedAt, note FROM order_status_logs WHERE order_id = ? ORDER BY changed_at DESC")
    .all(order.id) as Array<{ newStatus: string; changedAt: string; note: string | null }>;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Захиалгын төлөв</h1>
      <p className="mt-2 text-slate-700">
        {order.companyName ? `${order.companyName} · ` : ""}
        {order.contactName} · {order.type === "ROUND" ? "Бөөрөнхий" : "Дөрвөлжин"}
      </p>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <p className="text-sm text-slate-600">Одоогийн төлөв</p>
        <p className="mt-1 text-xl font-semibold text-slate-900">{orderStatusLabel(order.status)}</p>
        <p className="mt-2 text-xs text-slate-500">Үүссэн: {formatDateTime(order.createdAt)}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {latestQuote ? (
            <Link
              href={`/quote/${latestQuote.token}`}
              className="inline-flex items-center justify-center rounded-md bg-blue-700 px-3 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              Үнийн санал харах
            </Link>
          ) : null}
          {latestInvoice ? (
            <Link
              href={`/invoice/${latestInvoice.token}`}
              className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-3 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-900/15 transition hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              Нэхэмжлэл харах
            </Link>
          ) : null}
          {latestDispatch ? (
            <Link
              href={`/dispatch/${latestDispatch.token}`}
              className="inline-flex items-center justify-center rounded-md bg-fuchsia-700 px-3 py-2 text-sm font-semibold text-white shadow-sm shadow-fuchsia-900/15 transition hover:bg-fuchsia-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              Зарлагын баримт харах
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <h2 className="text-lg font-semibold text-slate-900">Түүх</h2>
        <div className="mt-4 grid gap-2">
          {logs.length === 0 ? (
            <p className="text-sm text-slate-600">Бичлэг алга.</p>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-600">{formatDateTime(log.changedAt)}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {orderStatusLabel(log.newStatus as OrderStatus)}
                </p>
                {log.note ? <p className="mt-1 text-sm text-slate-700">{log.note}</p> : null}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

