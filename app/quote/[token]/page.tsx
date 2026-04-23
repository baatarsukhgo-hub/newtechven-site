import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatMnt, orderStatusLabel, type OrderStatus } from "@/lib/domain";
import { QuoteActions } from "./QuoteActions";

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

export default async function QuotePage(props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  const db = getDb();

  const quote = db
    .prepare(
      `SELECT
        q.id,
        q.order_id as orderId,
        q.kind,
        q.subtotal_mnt as subtotalMnt,
        q.total_mnt as totalMnt,
        q.lead_time_days as leadTimeDays,
        q.note,
        q.created_at as createdAt,
        o.type as orderType,
        o.status as orderStatus,
        o.customer_company_name as companyName,
        o.customer_contact_name as contactName,
        o.customer_phone as phone,
        o.customer_email as email
      FROM quotes q
      JOIN orders o ON o.id = q.order_id
      WHERE q.public_token = ?
      LIMIT 1`,
    )
    .get(token) as
    | {
        id: string;
        orderId: string;
        kind: "PRELIMINARY" | "CONFIRMED";
        subtotalMnt: number;
        totalMnt: number;
        leadTimeDays: number | null;
        note: string | null;
        createdAt: string;
        orderType: "ROUND" | "RECT";
        orderStatus: OrderStatus;
        companyName: string | null;
        contactName: string;
        phone: string;
        email: string | null;
      }
    | undefined;

  if (!quote) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Үнийн санал олдсонгүй.</p>
      </section>
    );
  }

  const orderTokenRow = db
    .prepare("SELECT public_token as token FROM orders WHERE id = ?")
    .get(quote.orderId) as { token: string } | undefined;
  const orderToken = orderTokenRow?.token ?? "";

  const items = db
    .prepare(
      `SELECT
        id,
        category_name as categoryName,
        product_name as productName,
        display_name_snapshot as displayNameSnapshot,
        diameter_mm as diameterMm,
        qty,
        unit,
        unit_price_mnt as unitPriceMnt,
        line_total_mnt as lineTotalMnt,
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
    .all(quote.orderId) as Array<{
      id: string;
      categoryName: string | null;
      productName: string | null;
      displayNameSnapshot: string | null;
      diameterMm: number | null;
      qty: number;
      unit: string;
      unitPriceMnt: number | null;
      lineTotalMnt: number | null;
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
    }>;

  const canRespond = quote.kind === "CONFIRMED" && quote.orderStatus === "WAITING_CUSTOMER_APPROVAL";

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
            {quote.kind === "PRELIMINARY" ? "Урьдчилсан үнийн санал" : "Баталгаажсан үнийн санал"}
          </h1>
          <p className="mt-2 text-slate-700">
            {quote.companyName ? `${quote.companyName} · ` : ""}
            {quote.contactName}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Төлөв: <span className="font-semibold text-slate-900">{orderStatusLabel(quote.orderStatus)}</span>
          </p>
        </div>
        <Link
          href={orderToken ? `/order-status/${orderToken}` : "/order"}
          className="text-sm font-semibold text-blue-700 hover:text-blue-600"
        >
          Төлөв харах →
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">Нийт дүн</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{formatMnt(Number(quote.totalMnt))}</p>
          </div>
          <div className="text-sm text-slate-700">
            <p>Огноо: {formatDateTime(quote.createdAt)}</p>
            {quote.leadTimeDays ? <p>Хугацаа: {quote.leadTimeDays} өдөр</p> : null}
          </div>
        </div>

        {quote.note ? (
          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{quote.note}</p>
        ) : null}

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3 py-2">Тайлбар</th>
                <th className="px-3 py-2">Хэмжээс</th>
                <th className="px-3 py-2">Тоо</th>
                <th className="px-3 py-2">Үнэ</th>
                <th className="px-3 py-2">Дүн</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((it) => {
                const name = it.displayNameSnapshot ?? it.productName ?? it.rectType ?? "-";
                const unitPrice = it.finalUnitPriceMnt ?? it.preliminaryUnitPriceMnt ?? it.unitPriceMnt;
                const lineTotal = it.finalLineTotalMnt ?? it.preliminaryLineTotalMnt ?? it.lineTotalMnt;
                return (
                  <tr key={it.id} className="align-top">
                    <td className="px-3 py-2">
                      <p className="font-semibold text-slate-900">{name}</p>
                      <p className="text-xs text-slate-500">{it.categoryName ?? ""}</p>
                      {it.itemNote ? <p className="mt-1 text-xs text-slate-600">{it.itemNote}</p> : null}
                    </td>
                    <td className="px-3 py-2 text-slate-700">{specText(it)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                      {it.qty} {it.unit}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">{unitPrice ? formatMnt(Number(unitPrice)) : "-"}</td>
                    <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">
                      {lineTotal ? formatMnt(Number(lineTotal)) : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="px-3 py-3 text-right text-sm font-semibold text-slate-700">
                  Нийт
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-slate-900">{formatMnt(Number(quote.totalMnt))}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {quote.kind === "PRELIMINARY" ? (
          <p className="mt-4 text-sm text-slate-600">
            Энэ нь урьдчилсан тооцоо. Үйлдвэр баталгаажуулсны дараа эцсийн үнийн санал илгээгдэнэ.
          </p>
        ) : null}

        <QuoteActions token={token} canRespond={canRespond} />
      </div>
    </section>
  );
}

