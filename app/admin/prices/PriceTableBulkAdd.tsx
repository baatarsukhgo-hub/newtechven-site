"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult =
  | { ok: true; inserted: number; failed: number; errors?: Array<{ size: number; message: string }> }
  | { ok: false; message: string }
  | null;

const SIZES = [100, 125, 150, 200, 250, 280, 300, 315, 350, 400, 450, 500, 550, 600, 650, 700, 750] as const;

function parseNumberInput(value: string) {
  const normalized = value.replace(/[,\s]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseTextToItems(text: string) {
  const lines = text
    .split(/\r?\n/g)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const pairs: Array<{ size: number; unitPriceMnt: number }> = [];
  let hasPairs = false;

  for (const line of lines) {
    const parts = line.split(/[\t ,;]+/g).filter(Boolean);
    if (parts.length >= 2) {
      const size = parseNumberInput(parts[0] ?? "");
      const price = parseNumberInput(parts[1] ?? "");
      if (size !== null && price !== null) {
        pairs.push({ size: Math.trunc(size), unitPriceMnt: Math.round(price) });
        hasPairs = true;
      }
    }
  }

  if (hasPairs) return pairs;

  const values = lines
    .map((line) => parseNumberInput(line))
    .filter((n): n is number => n !== null)
    .map((n) => Math.round(n));

  const items: Array<{ size: number; unitPriceMnt: number }> = [];
  for (let i = 0; i < Math.min(values.length, SIZES.length); i++) {
    const size = SIZES[i]!;
    const price = values[i]!;
    items.push({ size, unitPriceMnt: price });
  }
  return items;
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
  if ("ok" in data && (data as { ok?: unknown }).ok === true) return data as any;
  if ("error" in data && typeof (data as { error?: unknown }).error === "string") {
    return { ok: false as const, message: (data as { error: string }).error };
  }
  return { ok: false as const, message: "Алдаа гарлаа. Дахин оролдоно уу." };
}

export function PriceTableBulkAdd(props: {
  productTypes: Array<{ value: string; label: string }>;
  subtypeOptions: Array<{ value: string; label: string }>;
  defaultEffectiveFrom: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [productType, setProductType] = useState(props.productTypes[0]?.value ?? "PIPE");
  const [subtype, setSubtype] = useState<string>("");
  const [effectiveFrom, setEffectiveFrom] = useState(props.defaultEffectiveFrom);
  const [note, setNote] = useState("");
  const [rawText, setRawText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);

  const subtypeRequired = useMemo(() => productType === "TEE" || productType === "CROSS", [productType]);
  const allowedSubtypeValues = useMemo(() => {
    if (productType === "TEE") return new Set(["PLUS", "Y", "TY"]);
    if (productType === "CROSS") return new Set(["PLUS", "Y", "CH", "TY"]);
    return new Set<string>();
  }, [productType]);
  const subtypeOptions = useMemo(() => {
    if (!subtypeRequired) return [];
    return props.subtypeOptions.filter((s) => allowedSubtypeValues.has(s.value));
  }, [allowedSubtypeValues, props.subtypeOptions, subtypeRequired]);

  const items = useMemo(() => parseTextToItems(rawText), [rawText]);
  const subtypeOk = !subtypeRequired || allowedSubtypeValues.has(subtype);

  const canSubmit = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom)) return false;
    if (!productType) return false;
    if (!subtypeOk) return false;
    if (items.length === 0) return false;
    return items.every((i) => Number.isFinite(i.size) && i.size > 0 && Number.isFinite(i.unitPriceMnt) && i.unitPriceMnt > 0);
  }, [effectiveFrom, items, productType, subtypeOk]);

  const onSubmit = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await postJson({
        action: "bulk_create",
        productType,
        subtype: subtypeRequired ? (subtype ? subtype : null) : null,
        effectiveFrom,
        note: note.trim() ? note.trim() : null,
        items,
      });
      setResult(r);
      if (r && (r as any).ok) startTransition(() => router.refresh());
    } finally {
      setBusy(false);
    }
  };

  const disabled = busy || isPending;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
      <h2 className="text-lg font-semibold text-slate-900">Олон хэмжээгээр үнэ оруулах</h2>
      <p className="mt-1 text-sm text-slate-600">
        Мөр мөрөөр `size price` (ж: `200 35000`) эсвэл зөвхөн үнэ (SIZES дарааллаар) paste хийж болно.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-12">
        <div className={subtypeRequired ? "md:col-span-3" : "md:col-span-4"}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Бүтээгдэхүүний төрөл</label>
          <select
            value={productType}
            onChange={(e) => {
              setProductType(e.target.value);
              setSubtype("");
            }}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            {props.productTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {subtypeRequired ? (
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Дэд төрөл</label>
            <select
              value={subtype}
              onChange={(e) => setSubtype(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
            >
              <option value="">(сонгоно)</option>
              {subtypeOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className={subtypeRequired ? "md:col-span-3" : "md:col-span-4"}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Effective from</label>
          <input
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            placeholder="YYYY-MM-DD"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-5">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Тайлбар (заавал биш)</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-12">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Үнэ (paste)</label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={6}
            placeholder={"Жишээ:\n100 14000\n125 15500\n150 16500\n...\n\nэсвэл:\n14000\n15500\n16500\n..."}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">Preview</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {items.slice(0, 12).map((it) => (
                <div key={it.size} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <div className="text-xs text-slate-500">Ø{it.size}</div>
                  <div className="font-semibold text-slate-900">{Number(it.unitPriceMnt).toLocaleString("mn-MN")} ₮</div>
                </div>
              ))}
              {items.length > 12 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-600">
                  Нийт {items.length} мөр
                </div>
              ) : null}
            </div>
            {!subtypeOk ? <p className="mt-2 text-xs text-rose-700">Дэд төрөл сонгоно уу.</p> : null}
          </div>
        </div>

        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">&nbsp;</label>
          <button
            type="button"
            disabled={!canSubmit || disabled}
            onClick={onSubmit}
            className="w-full rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            {busy ? "..." : "Оруулах"}
          </button>

          {result ? (
            "ok" in result && result.ok ? (
              <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                Амжилттай. Оруулсан: {result.inserted}, Алдаа: {result.failed}.
              </p>
            ) : (
              <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
                {("message" in result ? result.message : "Алдаа гарлаа.") as string}
              </p>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}

