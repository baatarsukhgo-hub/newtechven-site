import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatMnt, isOrderStatus, orderStatusLabel, type OrderStatus, type OrderType } from "@/lib/domain";
import { AdminOrderActions } from "./AdminOrderActions";
import { StatusBadge } from "../../_components/StatusBadge";
import { can, getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("mn-MN", { hour12: false });
}

function specText(item: {
  diameterMm: number | null;
  widthMm: number | null;
  heightMm: number | null;
  lengthMm: number | null;
  thicknessMm: number | null;
  material: string | null;
  insulated: number | null;
}) {
  if (item.diameterMm) return `Ø ${item.diameterMm}`;
  const w = item.widthMm ?? "-";
  const h = item.heightMm ?? "-";
  const l = item.lengthMm ?? "-";
  const base = `${w}×${h}×${l}`;
  const parts: string[] = [];
  if (item.thicknessMm) parts.push(`${item.thicknessMm}мм`);
  if (item.material) parts.push(item.material);
  if (item.insulated) parts.push("Дулаалгатай");
  return parts.length ? `${base} · ${parts.join(" · ")}` : base;
}

export default async function AdminOrderDetailPage(props: { params: Promise<{ id: string }> }) {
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

  const order = db
    .prepare(
      `SELECT
        id,
        public_token as publicToken,
        type,
        status,
        customer_company_name as companyName,
        customer_contact_name as contactName,
        customer_phone as phone,
        customer_email as email,
        customer_address as address,
        customer_note as note,
        created_at as createdAt,
        updated_at as updatedAt
      FROM orders WHERE id = ?`,
    )
    .get(id) as
    | {
        id: string;
        publicToken: string;
        type: OrderType;
        status: OrderStatus;
        companyName: string | null;
        contactName: string;
        phone: string;
        email: string | null;
        address: string | null;
        note: string | null;
        createdAt: string;
        updatedAt: string;
      }
    | undefined;

  if (!order) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Захиалга олдсонгүй.
      </section>
    );
  }

  type OrderItemRow = {
    id: string;
    itemType: string;
    pricingMode: string;
    categoryName: string | null;
    productName: string | null;
    diameterMm: number | null;
    qty: number;
    unit: string;
    unitPriceMnt: number | null;
    lineTotalMnt: number | null;
    displayNameSnapshot: string | null;
    preliminaryUnitPriceMnt: number | null;
    preliminaryLineTotalMnt: number | null;
    finalUnitPriceMnt: number | null;
    finalLineTotalMnt: number | null;
    rectType: string | null;
    widthMm: number | null;
    heightMm: number | null;
    lengthMm: number | null;
    thicknessMm: number | null;
    material: string | null;
    insulated: number | null;
    itemNote: string | null;
  };

  const items = db
    .prepare(
      `SELECT
        id,
        item_type as itemType,
        pricing_mode as pricingMode,
        category_name as categoryName,
        product_name as productName,
        diameter_mm as diameterMm,
        qty,
        unit,
        unit_price_mnt as unitPriceMnt,
        line_total_mnt as lineTotalMnt,
        display_name_snapshot as displayNameSnapshot,
        preliminary_unit_price_mnt as preliminaryUnitPriceMnt,
        preliminary_line_total_mnt as preliminaryLineTotalMnt,
        final_unit_price_mnt as finalUnitPriceMnt,
        final_line_total_mnt as finalLineTotalMnt,
        rect_type as rectType,
        width_mm as widthMm,
        height_mm as heightMm,
        length_mm as lengthMm,
        thickness_mm as thicknessMm,
        material,
        insulated,
        item_note as itemNote
      FROM order_items WHERE order_id = ?
      ORDER BY sort_order ASC, created_at ASC`,
    )
    .all(id) as OrderItemRow[];

  const latestQuote = db
    .prepare(
      "SELECT public_token as token, kind, subtotal_mnt as subtotalMnt, total_mnt as totalMnt, lead_time_days as leadTimeDays, created_at as createdAt FROM quotes WHERE order_id = ? ORDER BY created_at DESC LIMIT 1",
    )
    .get(id) as
    | {
        token: string;
        kind: string;
        subtotalMnt: number;
        totalMnt: number;
        leadTimeDays: number | null;
        createdAt: string;
      }
    | undefined;

  const latestInvoice = db
    .prepare(
      "SELECT public_token as token, invoice_no as invoiceNo, amount_mnt as amountMnt, created_at as createdAt FROM invoices WHERE order_id = ? ORDER BY created_at DESC LIMIT 1",
    )
    .get(id) as
    | { token: string; invoiceNo: string; amountMnt: number; createdAt: string }
    | undefined;

  const latestDispatch = db
    .prepare(
      "SELECT public_token as token, doc_no as docNo, created_at as createdAt FROM dispatch_documents WHERE order_id = ? ORDER BY created_at DESC LIMIT 1",
    )
    .get(id) as
    | { token: string; docNo: string; createdAt: string }
    | undefined;

  const logs = db
    .prepare(
      "SELECT old_status as oldStatus, new_status as newStatus, changed_by as changedBy, changed_at as changedAt, note FROM order_status_logs WHERE order_id = ? ORDER BY changed_at DESC",
    )
    .all(id) as Array<{
    oldStatus: string | null;
    newStatus: string;
    changedBy: string;
    changedAt: string;
    note: string | null;
  }>;

  const notifications = db
    .prepare(
      "SELECT channel, recipient, subject, provider, status, error, created_at as createdAt FROM notifications WHERE order_id = ? ORDER BY created_at DESC LIMIT 20",
    )
    .all(id) as Array<{
    channel: string;
    recipient: string;
    subject: string | null;
    provider: string;
    status: string;
    error: string | null;
    createdAt: string;
  }>;

  const prelimSubtotal = items.reduce((sum, it) => sum + (Number(it.preliminaryLineTotalMnt) || 0), 0);
  const legacySubtotal = items.reduce((sum, it) => sum + (Number(it.lineTotalMnt) || 0), 0);
  const displaySubtotal = prelimSubtotal || legacySubtotal || 0;

  const permissions = {
    canConfirmQuote: principal ? can(principal.role, "quotes.confirm") : false,
    canSendQuote: principal ? can(principal.role, "quotes.send") : false,
    canApproveOnBehalf: principal ? can(principal.role, "approve.on_behalf") : false,
    canGenerateInvoice: principal ? can(principal.role, "invoices.generate") : false,
    canUpdateProduction: principal ? can(principal.role, "production.update") : false,
  };

  const statusOk = isOrderStatus(order.status);

  return (
    <section className="grid gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/orders" className="text-sm font-semibold text-blue-700 hover:text-blue-600">
              ← Жагсаалт
            </Link>
            <span className="text-xs text-slate-400">/</span>
            <p className="text-xs text-slate-500">{order.id}</p>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900 sm:text-3xl">Захиалгын дэлгэрэнгүй</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {statusOk ? <StatusBadge status={order.status} /> : <span className="text-sm text-slate-700">{order.status}</span>}
            <span className="text-xs text-slate-400">·</span>
            <span className="text-sm text-slate-700">
              {order.type === "ROUND" ? "Бөөрөнхий" : "Дөрвөлжин"}
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-sm text-slate-600">Үүсгэсэн: {formatDateTime(order.createdAt)}</span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-sm text-slate-600">Сүүлд шинэчлэл: {formatDateTime(order.updatedAt)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm shadow-slate-900/5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Урьдчилсан дүн</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{displaySubtotal ? formatMnt(displaySubtotal) : "-"}</p>
          <p className="mt-1 text-xs text-slate-500">CONFIRMED quote байвал түүнийг ашиглана.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Харилцагч</h2>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Байгууллага</p>
                <p className="mt-1 font-semibold text-slate-900">{order.companyName ?? "-"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Холбоо барих хүн</p>
                <p className="mt-1 font-semibold text-slate-900">{order.contactName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Утас</p>
                <p className="mt-1 text-slate-700">{order.phone}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Имэйл</p>
                <p className="mt-1 text-slate-700">{order.email ?? "-"}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Хаяг</p>
                <p className="mt-1 text-slate-700">{order.address ?? "-"}</p>
              </div>
            </div>
            {order.note ? (
              <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{order.note}</p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Мөрүүд</h2>
            {items.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">Мөр байхгүй.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Нэр</th>
                      <th className="px-3 py-2">Хэмжээ</th>
                      <th className="px-3 py-2">Тоо</th>
                      <th className="px-3 py-2">Pricing</th>
                      <th className="px-3 py-2">Нэгж үнэ</th>
                      <th className="px-3 py-2">Дүн</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((it) => {
                      const name = it.displayNameSnapshot ?? it.productName ?? it.rectType ?? it.itemType;
                      const unitPrice = it.finalUnitPriceMnt ?? it.preliminaryUnitPriceMnt ?? it.unitPriceMnt;
                      const lineTotal = it.finalLineTotalMnt ?? it.preliminaryLineTotalMnt ?? it.lineTotalMnt;
                      return (
                        <tr key={it.id} className="align-top">
                          <td className="px-3 py-2 text-slate-700">
                            <p className="font-semibold text-slate-900">{name}</p>
                            {it.categoryName ? <p className="text-xs text-slate-500">{it.categoryName}</p> : null}
                            {it.itemNote ? <p className="mt-1 text-xs text-slate-600">{it.itemNote}</p> : null}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">{specText(it)}</td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {it.qty} {it.unit}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">{it.pricingMode}</td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {unitPrice ? formatMnt(Number(unitPrice)) : "-"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">
                            {lineTotal ? formatMnt(Number(lineTotal)) : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Timeline / Audit log</h2>
            <div className="mt-4 grid gap-2">
              {logs.length === 0 ? (
                <p className="text-sm text-slate-600">Бичлэг алга.</p>
              ) : (
                logs.map((log, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <p>{formatDateTime(log.changedAt)}</p>
                      <p className="font-semibold text-slate-700">{log.changedBy}</p>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {log.oldStatus && isOrderStatus(log.oldStatus) ? orderStatusLabel(log.oldStatus) + " → " : ""}
                      {isOrderStatus(log.newStatus) ? orderStatusLabel(log.newStatus) : log.newStatus}
                    </p>
                    {log.note ? <p className="mt-1 text-sm text-slate-700">{log.note}</p> : null}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Мэдэгдлийн түүх</h2>
            <div className="mt-4 grid gap-2">
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-600">Бичлэг алга.</p>
              ) : (
                notifications.map((n, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>{formatDateTime(n.createdAt)}</span>
                      <span className="font-semibold">{n.status}</span>
                    </div>
                    <p className="mt-1 font-semibold text-slate-900">
                      {n.channel} → {n.recipient}
                    </p>
                    {n.subject ? <p className="mt-1 text-slate-700">{n.subject}</p> : null}
                    <p className="mt-1 text-xs text-slate-500">Provider: {n.provider}</p>
                    {n.error ? <p className="mt-2 text-xs text-rose-700">Error: {n.error}</p> : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <AdminOrderActions orderId={order.id} status={order.status} orderType={order.type} permissions={permissions} />

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Линкүүд</h2>
            <div className="mt-3 grid gap-2 text-sm">
              <p className="text-slate-700">
                Статус линк:{" "}
                <Link className="font-semibold text-blue-700 hover:text-blue-600" href={`/order-status/${order.publicToken}`}>
                  /order-status/{order.publicToken}
                </Link>
              </p>
              {latestQuote ? (
                <p className="text-slate-700">
                  Quote линк:{" "}
                  <Link className="font-semibold text-blue-700 hover:text-blue-600" href={`/quote/${latestQuote.token}`}>
                    /quote/{latestQuote.token}
                  </Link>
                </p>
              ) : null}
              {latestInvoice ? (
                <p className="text-slate-700">
                  Invoice линк:{" "}
                  <Link className="font-semibold text-blue-700 hover:text-blue-600" href={`/invoice/${latestInvoice.token}`}>
                    /invoice/{latestInvoice.token}
                  </Link>
                </p>
              ) : null}
              {latestDispatch ? (
                <p className="text-slate-700">
                  Зарлагын баримт:{" "}
                  <Link className="font-semibold text-blue-700 hover:text-blue-600" href={`/dispatch/${latestDispatch.token}`}>
                    /dispatch/{latestDispatch.token}
                  </Link>
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
            <h2 className="text-lg font-semibold text-slate-900">Сүүлийн баримтууд</h2>
            <div className="mt-3 grid gap-2 text-sm text-slate-700">
              <p>
                Quote:{" "}
                {latestQuote ? (
                  <>
                    <span className="font-semibold text-slate-900">{latestQuote.kind}</span> · {formatMnt(Number(latestQuote.totalMnt))} ·{" "}
                    {formatDateTime(latestQuote.createdAt)}
                  </>
                ) : (
                  "-"
                )}
              </p>
              <p>
                Invoice:{" "}
                {latestInvoice ? (
                  <>
                    <span className="font-semibold text-slate-900">{latestInvoice.invoiceNo}</span> · {formatMnt(Number(latestInvoice.amountMnt))} ·{" "}
                    {formatDateTime(latestInvoice.createdAt)}
                  </>
                ) : (
                  "-"
                )}
              </p>
              <p>
                Зарлага:{" "}
                {latestDispatch ? (
                  <>
                    <span className="font-semibold text-slate-900">{latestDispatch.docNo}</span> · {formatDateTime(latestDispatch.createdAt)}
                  </>
                ) : (
                  "-"
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

