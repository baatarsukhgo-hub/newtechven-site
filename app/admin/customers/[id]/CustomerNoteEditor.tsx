"use client";

import { useMemo, useState } from "react";

type ActionResult = { ok: true } | { ok: false; message: string } | null;

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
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

export function CustomerNoteEditor(props: { customerId: string; initialNote: string; disabled?: boolean }) {
  const [value, setValue] = useState(props.initialNote);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);

  const canSave = useMemo(() => !props.disabled && !busy, [props.disabled, busy]);

  const onSave = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await postJson(`/api/admin/customers/${props.customerId}`, { internalNote: value });
      setResult(r);
      if (r && r.ok) window.location.reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={4}
        disabled={props.disabled}
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring disabled:bg-slate-100"
        placeholder="Дотоод тэмдэглэл..."
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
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

