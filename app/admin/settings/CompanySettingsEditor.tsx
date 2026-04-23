"use client";

import { useMemo, useState } from "react";

type Settings = {
  company_name: string;
  company_address: string;
  company_phone: string;
  company_email: string;
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
};

type ActionResult = { ok: true } | { ok: false; message: string } | null;

async function postJson(body: unknown) {
  const response = await fetch("/api/admin/settings", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = (await response.json().catch(() => null)) as unknown;
  if (!response.ok || !data || typeof data !== "object") return { ok: false as const, message: "Алдаа гарлаа." };
  if ("ok" in data && (data as { ok?: unknown }).ok === true) return { ok: true as const };
  if ("error" in data && typeof (data as { error?: unknown }).error === "string") {
    return { ok: false as const, message: (data as { error: string }).error };
  }
  return { ok: false as const, message: "Алдаа гарлаа." };
}

export function CompanySettingsEditor(props: { initial: Settings; disabled?: boolean }) {
  const [form, setForm] = useState<Settings>(props.initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);

  const canSave = useMemo(() => !props.disabled && !busy, [props.disabled, busy]);

  const onSave = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await postJson({ settings: form });
      setResult(r);
      if (r && r.ok) window.location.reload();
    } finally {
      setBusy(false);
    }
  };

  const onChange = (key: keyof Settings, value: string) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Компанийн нэр</label>
          <input
            value={form.company_name}
            onChange={(e) => onChange("company_name", e.target.value)}
            disabled={props.disabled}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Утас</label>
          <input
            value={form.company_phone}
            onChange={(e) => onChange("company_phone", e.target.value)}
            disabled={props.disabled}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Имэйл</label>
          <input
            value={form.company_email}
            onChange={(e) => onChange("company_email", e.target.value)}
            disabled={props.disabled}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Хаяг</label>
          <input
            value={form.company_address}
            onChange={(e) => onChange("company_address", e.target.value)}
            disabled={props.disabled}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-900">Төлбөрийн мэдээлэл (invoice дээр ашиглах)</p>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Банк</label>
            <input
              value={form.bank_name}
              onChange={(e) => onChange("bank_name", e.target.value)}
              disabled={props.disabled}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Данс</label>
            <input
              value={form.bank_account}
              onChange={(e) => onChange("bank_account", e.target.value)}
              disabled={props.disabled}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Дансны нэр</label>
            <input
              value={form.bank_account_name}
              onChange={(e) => onChange("bank_account_name", e.target.value)}
              disabled={props.disabled}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave}
          className="rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
        >
          {busy ? "..." : "Хадгалах"}
        </button>
        {result ? (
          result.ok ? (
            <span className="text-sm font-semibold text-emerald-700">OK</span>
          ) : (
            <span className="text-sm text-rose-700">{result.message}</span>
          )
        ) : null}
      </div>
    </div>
  );
}

