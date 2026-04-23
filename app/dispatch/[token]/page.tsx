import { getDb } from "@/lib/db";
import { PrintButton } from "@/app/invoice/[token]/PrintButton";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("mn-MN");
}

export default async function DispatchPage(props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  const db = getDb();

  const doc = db
    .prepare(
      `SELECT
        d.doc_no as docNo,
        d.note,
        d.created_at as createdAt,
        d.handover_name as handoverName,
        d.handover_phone as handoverPhone,
        d.handover_at as handoverAt,
        o.customer_company_name as companyName,
        o.customer_contact_name as contactName,
        o.customer_phone as phone,
        o.customer_address as address
      FROM dispatch_documents d
      JOIN orders o ON o.id = d.order_id
      WHERE d.public_token = ?
      LIMIT 1`,
    )
    .get(token) as
    | {
        docNo: string;
        note: string | null;
        createdAt: string;
        handoverName: string | null;
        handoverPhone: string | null;
        handoverAt: string | null;
        companyName: string | null;
        contactName: string;
        phone: string;
        address: string | null;
      }
    | undefined;

  if (!doc) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Баримт олдсонгүй.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 print:px-0 print:py-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Зарлагын баримт / Хүлээлцсэн баримт</h1>
          <p className="mt-1 text-sm text-slate-600">№ {doc.docNo}</p>
        </div>
        <PrintButton />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-900/5 print:shadow-none">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Нью Тех Вен ХХК</p>
            <p className="mt-1 text-sm text-slate-600">Бараа хүлээлгэн өгөх баримт</p>
          </div>
          <div className="text-sm text-slate-700">
            <p>Огноо: {formatDate(doc.createdAt)}</p>
            {doc.handoverAt ? <p className="mt-1">Хүлээлцсэн: {formatDate(doc.handoverAt)}</p> : null}
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Харилцагч</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {doc.companyName ? `${doc.companyName} · ` : ""}
              {doc.contactName}
            </p>
            <p className="mt-1 text-sm text-slate-700">{doc.phone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Хаяг</p>
            <p className="mt-1 text-sm text-slate-700">{doc.address ?? "-"}</p>
          </div>
        </div>

        {doc.note ? (
          <p className="mt-4 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">{doc.note}</p>
        ) : null}

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-900">Хүлээлгэн өгсөн</p>
            <div className="mt-6 h-16 rounded-md border border-dashed border-slate-300" />
            <p className="mt-2 text-xs text-slate-500">Гарын үсэг / тамга</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-900">Хүлээн авсан</p>
            <div className="mt-6 h-16 rounded-md border border-dashed border-slate-300" />
            <p className="mt-2 text-xs text-slate-500">Гарын үсэг / тамга</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-900">Хүлээн авсан хүний мэдээлэл</p>
          <div className="mt-2 grid gap-1 text-sm text-slate-700">
            <p>Нэр: {doc.handoverName ?? "-"}</p>
            <p>Утас: {doc.handoverPhone ?? "-"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

