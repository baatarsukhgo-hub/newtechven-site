import { getDb } from "@/lib/db";
import { formatMnt } from "@/lib/domain";
import { PrintButton } from "./PrintButton";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("mn-MN");
}

type CompanySettings = {
  company_name: string;
  company_address: string;
  company_phone: string;
  company_email: string;
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
};

function loadCompanySettings(db: ReturnType<typeof getDb>): CompanySettings {
  const rows = db.prepare("SELECT key, value FROM company_settings").all() as Array<{ key: string; value: string }>;
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const get = (key: keyof CompanySettings) => map.get(key) ?? "";

  return {
    company_name: get("company_name") || "Нью Тех Вен ХХК",
    company_address: get("company_address"),
    company_phone: get("company_phone"),
    company_email: get("company_email"),
    bank_name: get("bank_name"),
    bank_account: get("bank_account"),
    bank_account_name: get("bank_account_name"),
  };
}

export default async function InvoicePage(props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  const db = getDb();
  const settings = loadCompanySettings(db);

  const invoice = db
    .prepare(
      `SELECT
        i.id,
        i.invoice_no as invoiceNo,
        i.amount_mnt as amountMnt,
        i.note,
        i.created_at as createdAt,
        o.customer_company_name as companyName,
        o.customer_contact_name as contactName,
        o.customer_phone as phone,
        o.customer_email as email,
        o.customer_address as address
      FROM invoices i
      JOIN orders o ON o.id = i.order_id
      WHERE i.public_token = ?
      LIMIT 1`,
    )
    .get(token) as
    | {
        id: string;
        invoiceNo: string;
        amountMnt: number;
        note: string | null;
        createdAt: string;
        companyName: string | null;
        contactName: string;
        phone: string;
        email: string | null;
        address: string | null;
      }
    | undefined;

  if (!invoice) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Нэхэмжлэл олдсонгүй.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 print:px-0 print:py-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Нэхэмжлэл</h1>
          <p className="mt-1 text-sm text-slate-600">№ {invoice.invoiceNo}</p>
        </div>
        <PrintButton />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-900/5 print:shadow-none">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">{settings.company_name}</p>
            <p className="mt-1 text-sm text-slate-600">Агааржуулалт, салхивч хоолойн үйлдвэрлэл</p>
            {settings.company_phone ? <p className="mt-1 text-sm text-slate-600">Утас: {settings.company_phone}</p> : null}
            {settings.company_email ? <p className="mt-1 text-sm text-slate-600">Имэйл: {settings.company_email}</p> : null}
            {settings.company_address ? <p className="mt-1 text-sm text-slate-600">Хаяг: {settings.company_address}</p> : null}
          </div>
          <div className="text-sm text-slate-700">
            <p>Огноо: {formatDate(invoice.createdAt)}</p>
            <p className="mt-1">
              Дүн: <span className="font-semibold text-slate-900">{formatMnt(Number(invoice.amountMnt))}</span>
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Харилцагч</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {invoice.companyName ? `${invoice.companyName} · ` : ""}
              {invoice.contactName}
            </p>
            <p className="mt-1 text-sm text-slate-700">{invoice.phone}</p>
            {invoice.email ? <p className="mt-1 text-sm text-slate-700">{invoice.email}</p> : null}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Хаяг</p>
            <p className="mt-1 text-sm text-slate-700">{invoice.address ?? "-"}</p>
          </div>
        </div>

        {invoice.note ? (
          <p className="mt-4 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">{invoice.note}</p>
        ) : null}

        {(settings.bank_name || settings.bank_account || settings.bank_account_name) ? (
          <div className="mt-6 rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-900">Төлбөрийн мэдээлэл</p>
            <div className="mt-2 grid gap-1 text-sm text-slate-700">
              {settings.bank_name ? <p>Банк: {settings.bank_name}</p> : null}
              {settings.bank_account ? <p>Данс: {settings.bank_account}</p> : null}
              {settings.bank_account_name ? <p>Дансны нэр: {settings.bank_account_name}</p> : null}
            </div>
          </div>
        ) : null}

        <div className="mt-6 rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">Нийт төлөх дүн</p>
            <p className="text-lg font-semibold text-slate-900">{formatMnt(Number(invoice.amountMnt))}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

