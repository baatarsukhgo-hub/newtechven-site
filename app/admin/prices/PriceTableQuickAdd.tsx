"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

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

export function PriceTableQuickAdd(props: {
  productTypes: Array<{ value: string; label: string }>;
  subtypeOptions: Array<{ value: string; label: string }>;
  defaultEffectiveFrom: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [productType, setProductType] = useState(props.productTypes[0]?.value ?? "PIPE");
  const [subtype, setSubtype] = useState<string>("");
  const [sizeText, setSizeText] = useState<string>("");
  const [unitPriceText, setUnitPriceText] = useState<string>("");
  const [effectiveFrom, setEffectiveFrom] = useState(props.defaultEffectiveFrom);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);

  const productGroup = useMemo(() => (productType === "PIPE" ? "ROUND_DUCT" : "ROUND_FITTING"), [productType]);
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

  const size = useMemo(() => (sizeText.trim() ? parseNumberInput(sizeText.trim()) : null), [sizeText]);
  const unitPrice = useMemo(() => (unitPriceText.trim() ? parseNumberInput(unitPriceText.trim()) : null), [unitPriceText]);

  const canSubmit = useMemo(() => {
    const subtypeOk = !subtypeRequired || allowedSubtypeValues.has(subtype);
    return (
      Boolean(productGroup && productType) &&
      size !== null &&
      size > 0 &&
      unitPrice !== null &&
      unitPrice > 0 &&
      subtypeOk &&
      /^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom)
    );
  }, [allowedSubtypeValues, effectiveFrom, productGroup, productType, size, subtype, subtypeRequired, unitPrice]);

  const onSubmit = async () => {
    setBusy(true);
    setResult(null);
    try {
      const subtypeOk = !subtypeRequired || allowedSubtypeValues.has(subtype);
      if (!subtypeOk) {
        setResult({ ok: false, message: "Дэд төрөл сонгоно уу." });
        return;
      }
      if (size === null || unitPrice === null) {
        setResult({ ok: false, message: "Хэмжээ болон үнийг зөв оруулна уу." });
        return;
      }
      const r = await postJson({
        action: "create",
        productGroup,
        productType,
        subtype: subtypeRequired ? (subtype ? subtype : null) : null,
        size: Math.trunc(size),
        unitPriceMnt: Math.round(unitPrice),
        effectiveFrom,
        note: note.trim() ? note.trim() : null,
      });
      setResult(r);
      if (r && r.ok) startTransition(() => router.refresh());
    } finally {
      setBusy(false);
    }
  };

  const disabled = busy || isPending;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
      <h2 className="text-lg font-semibold text-slate-900">Шинэ үнэ нэмэх</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Product group</label>
          <div className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800">
            {productGroup}
          </div>
        </div>

        <div className="md:col-span-2">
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

        <div className={subtypeRequired ? "md:col-span-2" : "md:col-span-1"}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Size</label>
          <input
            value={sizeText}
            inputMode="numeric"
            onChange={(e) => setSizeText(sanitizeNumberText(e.target.value))}
            placeholder="Ж: 200"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className={subtypeRequired ? "md:col-span-2" : "md:col-span-2"}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Нэгж үнэ (₮)</label>
          <input
            value={unitPriceText}
            inputMode="numeric"
            onChange={(e) => setUnitPriceText(sanitizeNumberText(e.target.value))}
            placeholder="Ж: 35000"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className={subtypeRequired ? "md:col-span-2" : "md:col-span-2"}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Effective from</label>
          <input
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            placeholder="YYYY-MM-DD"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Тайлбар</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Заавал биш"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">&nbsp;</label>
          <button
            type="button"
            disabled={!canSubmit || disabled}
            onClick={onSubmit}
            className="w-full rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            {busy ? "..." : "Нэмэх"}
          </button>
        </div>
      </div>

      {result ? (
        result.ok ? (
          <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Амжилттай.</p>
        ) : (
          <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{result.message}</p>
        )
      ) : null}
    </div>
  );
}

