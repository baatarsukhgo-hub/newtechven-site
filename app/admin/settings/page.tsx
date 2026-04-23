import { getDb } from "@/lib/db";
import { can, getAdminPrincipalFromHeaders, requirePermission } from "@/lib/rbac";
import { CompanySettingsEditor } from "./CompanySettingsEditor";

export const dynamic = "force-dynamic";

type Settings = {
  company_name: string;
  company_address: string;
  company_phone: string;
  company_email: string;
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
};

function getValue(map: Map<string, string>, key: keyof Settings) {
  return map.get(key) ?? "";
}

export default async function AdminSettingsPage() {
  const principal = await getAdminPrincipalFromHeaders();
  if (!requirePermission(principal, "orders.read")) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        Энэ хэсгийг харах эрхгүй.
      </section>
    );
  }

  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM company_settings").all() as Array<{ key: string; value: string }>;
  const map = new Map(rows.map((r) => [r.key, r.value]));

  const initial: Settings = {
    company_name: getValue(map, "company_name"),
    company_address: getValue(map, "company_address"),
    company_phone: getValue(map, "company_phone"),
    company_email: getValue(map, "company_email"),
    bank_name: getValue(map, "bank_name"),
    bank_account: getValue(map, "bank_account"),
    bank_account_name: getValue(map, "bank_account_name"),
  };

  const canManage = principal ? can(principal.role, "settings.manage") : false;

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Тохиргоо</h1>
        <p className="mt-1 text-sm text-slate-600">Компанийн мэдээлэл болон баримтын тохиргоо (минимал).</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <CompanySettingsEditor initial={initial} disabled={!canManage} />
        {!canManage ? (
          <p className="mt-3 text-sm text-amber-800">
            Энэ хэрэглэгч `settings.manage` эрхгүй тул зөвхөн харах боломжтой.
          </p>
        ) : null}
      </div>
    </section>
  );
}

