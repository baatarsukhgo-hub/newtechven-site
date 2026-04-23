"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type PriceRow = {
  id: string;
  productGroup: string;
  productType: string;
  subtype: string | null;
  size: number;
  unitPriceMnt: number;
  effectiveFrom: string;
  note: string | null;
};

type ActionResult = { ok: true } | { ok: false; message: string } | null;

function sanitizeNumberText(value: string) {
  return value.replace(/[^\d.,\s-]/g, "");
}

function parseNumberInput(value: string) {
  const normalized = value.replace(/[,\s]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

async function postJson(body: unknown) {
  const response = await fetch("/api/admin/prices", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as unknown;
  if (!response.ok || !data || typeof data !== "object") {
    if (response.status === 401) return { ok: false as const, message: "Нэвтэрч дахин оролдоно уу." };
    if (response.status === 403) return { ok: false as const, message: "Энэ үйлдлийг хийх эрхгүй байна." };
    return { ok: false as const, message: "Алдаа гарлаа. Дахин оролдоно уу." };
  }
  if ("ok" in data && (data as { ok?: unknown }).ok === true) return { ok: true as const };
  if ("error" in data && typeof (data as { error?: unknown }).error === "string") {
    return { ok: false as const, message: (data as { error: string }).error };
  }
  return { ok: false as const, message: "Алдаа гарлаа. Дахин оролдоно уу." };
}

export function PriceTableActions(props: { row: PriceRow }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [unitPriceText, setUnitPriceText] = useState(String(props.row.unitPriceMnt));
  const [note, setNote] = useState(props.row.note ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<ActionResult>(null);

  const disabled = busy !== null || isPending;

  const unitPrice = useMemo(() => (unitPriceText.trim() ? parseNumberInput(unitPriceText.trim()) : null), [unitPriceText]);
  const canSave = unitPrice !== null && unitPrice > 0;

  const run = async (key: string, fn: () => Promise<ActionResult>) => {
    setResult(null);
    setBusy(key);
    try {
      const r = await fn();
      setResult(r);
      if (r && r.ok) startTransition(() => router.refresh());
    } catch {
      setResult({ ok: false, message: "Алдаа гарлаа. Дахин оролдоно уу." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {mode === "view" ? (
        <button
          type="button"
          onClick={() => setMode("edit")}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
        >
          Засах
        </button>
      ) : (
        <>
          <input
            value={unitPriceText}
            inputMode="numeric"
            onChange={(e) => setUnitPriceText(sanitizeNumberText(e.target.value))}
            className="w-28 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
            placeholder="Үнэ"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-44 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
            placeholder="Тайлбар"
          />
          <button
            type="button"
            disabled={disabled || !canSave}
            onClick={() =>
              run("save", () =>
                postJson({
                  action: "update",
                  id: props.row.id,
                  unitPriceMnt: Math.round(unitPrice ?? 0),
                  note: note.trim() ? note.trim() : null,
                }),
              )
            }
            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {busy === "save" ? "..." : "Хадгалах"}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setMode("view");
              setResult(null);
              setUnitPriceText(String(props.row.unitPriceMnt));
              setNote(props.row.note ?? "");
            }}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed"
          >
            Болих
          </button>
        </>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => run("deactivate", () => postJson({ action: "deactivate", id: props.row.id }))}
        className="rounded-md bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {busy === "deactivate" ? "..." : "Идэвхгүй болгох"}
      </button>

      {result ? (
        result.ok ? (
          <span className="text-xs font-semibold text-emerald-700">OK</span>
        ) : (
          <span className="max-w-[220px] text-xs text-rose-700">{result.message}</span>
        )
      ) : null}
    </div>
  );
}

