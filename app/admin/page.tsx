import Link from "next/link";
import { getDb } from "@/lib/db";
import { isOrderStatus, orderStatusLabel, type OrderStatus, type OrderType } from "@/lib/domain";
import { StatusBadge } from "./_components/StatusBadge";
import { getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

type KpiItem = { status: OrderStatus; label: string };

const KPI: KpiItem[] = [
  { status: "NEW_REQUEST", label: "Шинэ хүсэлт" },
  { status: "UNDER_FACTORY_REVIEW", label: "Үйлдвэрийн хяналт" },
  { status: "WAITING_CUSTOMER_APPROVAL", label: "Зөвшөөрөл хүлээж буй" },
  { status: "INVOICE_SENT", label: "Нэхэмжлэл илгээгдсэн" },
  { status: "IN_PRODUCTION", label: "Үйлдвэрлэлд" },
  { status: "READY_FOR_PICKUP", label: "Бэлэн болсон" },
  { status: "RELEASED_FROM_FACTORY", label: "Бараа гарсан" },
];

export default async function AdminDashboardPage() {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "orders.read")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const db = getDb();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const month = today.slice(0, 7);

  const countsRaw = db
    .prepare("SELECT status, COUNT(*) as count FROM orders GROUP BY status")
    .all() as Array<{ status: string; count: number }>;

  const counts = new Map<OrderStatus, number>();
  for (const row of countsRaw) {
    if (typeof row.status === "string" && isOrderStatus(row.status)) {
      counts.set(row.status, Number(row.count) || 0);
    }
  }

  const todayCount = db
    .prepare("SELECT COUNT(*) as count FROM orders WHERE substr(created_at, 1, 10) = ?")
    .get(today) as { count: number };

  const monthCount = db
    .prepare("SELECT COUNT(*) as count FROM orders WHERE substr(created_at, 1, 7) = ?")
    .get(month) as { count: number };

  const latestOrders = db
    .prepare(
      `SELECT id, type, status, customer_company_name as companyName, customer_contact_name as contactName, created_at as createdAt
       FROM orders
       ORDER BY created_at DESC
       LIMIT 10`,
    )
    .all() as Array<{
    id: string;
    type: OrderType;
    status: OrderStatus;
    companyName: string | null;
    contactName: string;
    createdAt: string;
  }>;

  const attention = db
    .prepare(
      `SELECT id, type, status, customer_contact_name as contactName, customer_phone as phone, created_at as createdAt
       FROM orders
       WHERE status IN ('UNDER_FACTORY_REVIEW', 'WAITING_CUSTOMER_APPROVAL', 'INVOICE_SENT')
       ORDER BY created_at ASC
       LIMIT 10`,
    )
    .all() as Array<{
    id: string;
    type: OrderType;
    status: OrderStatus;
    contactName: string;
    phone: string;
    createdAt: string;
  }>;

  const statusChanges = db
    .prepare(
      `SELECT l.order_id as orderId, l.old_status as oldStatus, l.new_status as newStatus, l.changed_by as changedBy, l.changed_at as changedAt
       FROM order_status_logs l
       ORDER BY l.changed_at DESC
       LIMIT 10`,
    )
    .all() as Array<{
    orderId: string;
    oldStatus: string | null;
    newStatus: string;
    changedBy: string;
    changedAt: string;
  }>;

  return (
    <section className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-4">
        {KPI.map((k) => (
          <div key={k.status} className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm shadow-slate-900/5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">{k.label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{counts.get(k.status) ?? 0}</p>
            <p className="mt-2 text-xs text-slate-500">{orderStatusLabel(k.status)}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm shadow-slate-900/5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Өнөөдөр</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{Number(todayCount.count) || 0}</p>
          <p className="mt-2 text-xs text-slate-500">{today}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm shadow-slate-900/5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Энэ сар</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{Number(monthCount.count) || 0}</p>
          <p className="mt-2 text-xs text-slate-500">{month}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5 lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">Сүүлийн 10 захиалга</h2>
            <Link className="text-sm font-semibold text-blue-700 hover:text-blue-600" href="/admin/orders">
              Бүгдийг харах →
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-3 py-2">Дугаар</th>
                  <th className="px-3 py-2">Огноо</th>
                  <th className="px-3 py-2">Харилцагч</th>
                  <th className="px-3 py-2">Төрөл</th>
                  <th className="px-3 py-2">Төлөв</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latestOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">
                      <Link className="text-blue-700 hover:text-blue-600" href={`/admin/orders/${o.id}`}>
                        {o.id}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{formatDateTime(o.createdAt)}</td>
                    <td className="px-3 py-2 text-slate-700">
                      {o.companyName ? `${o.companyName} · ` : ""}
                      {o.contactName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">{o.type}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <h2 className="text-lg font-semibold text-slate-900">Анхаарал шаардсан</h2>
          <div className="mt-4 grid gap-2">
            {attention.length === 0 ? (
              <p className="text-sm text-slate-600">Одоогоор байхгүй.</p>
            ) : (
              attention.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 transition hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span>{formatDateTime(o.createdAt)}</span>
                    <span className="font-semibold">{o.phone}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{o.contactName}</p>
                  <div className="mt-2">
                    <StatusBadge status={o.status} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <h2 className="text-lg font-semibold text-slate-900">Сүүлд өөрчлөгдсөн статусууд</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3 py-2">Огноо</th>
                <th className="px-3 py-2">Захиалга</th>
                <th className="px-3 py-2">Өөрчлөлт</th>
                <th className="px-3 py-2">Хэн</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {statusChanges.map((l, idx) => (
                <tr key={idx}>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">{formatDateTime(l.changedAt)}</td>
                  <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">
                    <Link className="text-blue-700 hover:text-blue-600" href={`/admin/orders/${l.orderId}`}>
                      {l.orderId}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    {l.oldStatus && isOrderStatus(l.oldStatus) ? orderStatusLabel(l.oldStatus) + " → " : ""}
                    {isOrderStatus(l.newStatus) ? orderStatusLabel(l.newStatus) : l.newStatus}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">{l.changedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Тэмдэглэл: энэ MVP дээр төлбөрийн төлөв/тайланг тусад нь тооцоолоогүй.
        </p>
      </div>
    </section>
  );
}
