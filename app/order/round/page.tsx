"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatMnt } from "@/lib/domain";

type ProductTypeOption = {
  type: string;
  label: string;
  requiresSubtype: boolean;
  subtypes: Array<{ value: string; label: string }>;
};

type Catalog = {
  productTypes: ProductTypeOption[];
  sizes: number[];
  prices: Array<{
    productGroup: string;
    productType: string;
    subtype: string | null;
    size: number;
    unitPriceMnt: number;
    effectiveFrom: string;
  }>;
};

type RoundOrderItem = {
  id: string;
  productType: string;
  subtype: string;
  size: string;
  qty: number;
};

type RoundOrderForm = {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  items: RoundOrderItem[];
};

function newRowId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function keyOf(productType: string, subtype: string, size: string) {
  return `${productType}|${subtype || ""}|${size}`;
}

export default function RoundOrderPage() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<
    | null
    | { ok: true; quoteToken: string; orderToken: string }
    | { ok: false; message: string }
  >(null);

  const [form, setForm] = useState<RoundOrderForm>({
    companyName: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
    note: "",
    items: [
      {
        id: newRowId(),
        productType: "",
        subtype: "",
        size: "",
        qty: 1,
      },
    ],
  });

  useEffect(() => {
    let cancelled = false;
    setLoadingCatalog(true);
    setCatalogError(null);
    fetch("/api/public/catalog/round", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("failed");
        const data = (await res.json()) as Catalog;
        if (!cancelled) setCatalog(data);
      })
      .catch(() => {
        if (!cancelled) setCatalogError("Үнийн мэдээлэл ачааллахад алдаа гарлаа.");
      })
      .finally(() => {
        if (!cancelled) setLoadingCatalog(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const emailOk = useMemo(() => isValidEmail(form.email), [form.email]);

  const productTypeMap = useMemo(() => {
    const map = new Map<string, ProductTypeOption>();
    for (const t of catalog?.productTypes ?? []) map.set(t.type, t);
    return map;
  }, [catalog?.productTypes]);

  const priceMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of catalog?.prices ?? []) {
      map.set(keyOf(row.productType, row.subtype ?? "", String(row.size)), Number(row.unitPriceMnt));
    }
    return map;
  }, [catalog?.prices]);

  const availableSizes = useMemo(() => {
    const sizesByKey = new Map<string, string[]>();
    for (const row of catalog?.prices ?? []) {
      const k = `${row.productType}|${row.subtype ?? ""}`;
      const list = sizesByKey.get(k) ?? [];
      list.push(String(row.size));
      sizesByKey.set(k, list);
    }
    for (const [k, list] of sizesByKey) {
      sizesByKey.set(k, Array.from(new Set(list)).sort((a, b) => Number(a) - Number(b)));
    }
    return sizesByKey;
  }, [catalog?.prices]);

  const totals = useMemo(() => {
    let subtotal = 0;
    const lines = new Map<string, { unitPriceMnt: number | null; lineTotalMnt: number | null }>();
    for (const item of form.items) {
      const unitPrice = priceMap.get(keyOf(item.productType, item.subtype, item.size)) ?? null;
      const qty = Number.isFinite(item.qty) ? item.qty : 0;
      const lineTotal = unitPrice !== null ? Math.round(qty * unitPrice) : null;
      if (lineTotal !== null) subtotal += lineTotal;
      lines.set(item.id, { unitPriceMnt: unitPrice, lineTotalMnt: lineTotal });
    }
    return { subtotalMnt: subtotal, lines };
  }, [form.items, priceMap]);

  const canSubmit = useMemo(() => {
    if (submitting) return false;
    if (!catalog || loadingCatalog) return false;
    if (!form.contactName.trim()) return false;
    if (!form.phone.trim()) return false;
    if (!emailOk) return false;
    if (form.items.length === 0) return false;

    for (const item of form.items) {
      if (!item.productType) return false;
      const type = productTypeMap.get(item.productType);
      if (!type) return false;
      if (type.requiresSubtype && !item.subtype) return false;
      if (!item.size) return false;
      if (!item.qty || item.qty <= 0) return false;
      const unitPrice = priceMap.get(keyOf(item.productType, item.subtype, item.size));
      if (!unitPrice) return false;
    }

    return true;
  }, [catalog, emailOk, form.contactName, form.items, form.phone, loadingCatalog, priceMap, productTypeMap, submitting]);

  const onSubmit = async () => {
    setResult(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/public/orders/round", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          companyName: form.companyName,
          contactName: form.contactName,
          phone: form.phone,
          email: form.email,
          address: form.address,
          note: form.note,
          items: form.items.map((item) => ({
            productType: item.productType,
            subtype: item.subtype || null,
            size: Number(item.size),
            qty: item.qty,
          })),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | null
        | { ok: true; quoteToken: string; orderToken: string }
        | { ok: false; error: string };

      if (!response.ok || !data) {
        setResult({ ok: false, message: "Алдаа гарлаа. Дараа дахин оролдоно уу." });
        return;
      }

      if ("ok" in data && data.ok) {
        setResult({ ok: true, quoteToken: data.quoteToken, orderToken: data.orderToken });
        return;
      }

      setResult({ ok: false, message: ("error" in data && data.error) || "Алдаа гарлаа." });
    } catch {
      setResult({ ok: false, message: "Сүлжээний алдаа. Дараа дахин оролдоно уу." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Бөөрөнхий хоолойн захиалга</h1>
          <p className="mt-2 max-w-3xl leading-relaxed text-slate-700">
            Үнийг автоматаар тооцоолж урьдчилсан нийт дүнг харуулна. Үйлдвэр эцэслэн баталгаажуулсны дараа
            үнийн санал танд илгээгдэнэ.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/order"
              className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              Захиалгын сонголт
            </Link>
          </div>
        </div>
      </div>

      {loadingCatalog ? (
        <p className="mt-6 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
          Үнийн мэдээлэл ачааллаж байна...
        </p>
      ) : catalogError ? (
        <p className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          {catalogError}
        </p>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <h2 className="text-lg font-semibold text-slate-900">Харилцагчийн мэдээлэл</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Байгууллагын нэр (заавал биш)</label>
              <input
                value={form.companyName}
                onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Холбоо барих хүн</label>
              <input
                value={form.contactName}
                onChange={(e) => setForm((p) => ({ ...p, contactName: e.target.value }))}
                required
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Утас</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                required
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Имэйл (заавал биш)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              />
              {!emailOk ? <p className="mt-1 text-xs text-rose-700">Имэйл хаяг буруу байна.</p> : null}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Хаяг (заавал биш)</label>
              <input
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Тайлбар (заавал биш)</label>
              <textarea
                rows={3}
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                className="w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Захиалгын мөр</h2>
            <button
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  items: [
                    ...p.items,
                    { id: newRowId(), productType: "", subtype: "", size: "", qty: 1 },
                  ],
                }))
              }
              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              Мөр нэмэх
            </button>
          </div>

          <div className="mt-4 grid gap-3">
            {form.items.map((item, idx) => {
              const type = item.productType ? productTypeMap.get(item.productType) ?? null : null;
              const sizeKey = `${item.productType}|${type?.requiresSubtype ? item.subtype : ""}`;
              const sizeOptions = availableSizes.get(sizeKey) ?? [];
              const line = totals.lines.get(item.id);
              return (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">Мөр {idx + 1}</p>
                    {form.items.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, items: p.items.filter((x) => x.id !== item.id) }))}
                        className="text-sm font-semibold text-rose-700 hover:text-rose-600"
                      >
                        Устгах
                      </button>
                    ) : null}
                  </div>

                  <div className="mt-3 grid gap-3 md:grid-cols-12">
                    <div className="md:col-span-4">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Бүтээгдэхүүний төрөл
                      </label>
                      <select
                        value={item.productType}
                        onChange={(e) => {
                          const productType = e.target.value;
                          setForm((p) => ({
                            ...p,
                            items: p.items.map((x) =>
                              x.id === item.id ? { ...x, productType, subtype: "", size: "" } : x,
                            ),
                          }));
                        }}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                      >
                        <option value="">Сонгох...</option>
                        {catalog?.productTypes.map((t) => (
                          <option key={t.type} value={t.type}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Хэлбэр / дэд төрөл
                      </label>
                      <select
                        value={item.subtype}
                        onChange={(e) => {
                          const subtype = e.target.value;
                          setForm((p) => ({
                            ...p,
                            items: p.items.map((x) => (x.id === item.id ? { ...x, subtype, size: "" } : x)),
                          }));
                        }}
                        disabled={!type || !type.requiresSubtype}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring disabled:bg-slate-50"
                      >
                        <option value="">{type?.requiresSubtype ? "Сонгох..." : "Шаардлагагүй"}</option>
                        {type?.requiresSubtype
                          ? type.subtypes.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))
                          : null}
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Хэмжээ
                      </label>
                      <select
                        value={item.size}
                        onChange={(e) => {
                          const size = e.target.value;
                          setForm((p) => ({
                            ...p,
                            items: p.items.map((x) => (x.id === item.id ? { ...x, size } : x)),
                          }));
                        }}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                        disabled={!item.productType || (type?.requiresSubtype ? !item.subtype : false)}
                      >
                        <option value="">Сонгох...</option>
                        {sizeOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Тоо
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={item.qty}
                        onChange={(e) => {
                          const qty = Number(e.target.value);
                          setForm((p) => ({
                            ...p,
                            items: p.items.map((x) => (x.id === item.id ? { ...x, qty } : x)),
                          }));
                        }}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                    <p>
                      Нэгж үнэ:{" "}
                      <span className="font-semibold text-slate-900">
                        {line?.unitPriceMnt ? formatMnt(line.unitPriceMnt) : "-"}
                      </span>
                    </p>
                    <p className="sm:text-right">
                      Дүн:{" "}
                      <span className="font-semibold text-slate-900">
                        {line?.lineTotalMnt ? formatMnt(line.lineTotalMnt) : "-"}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {result ? (
              result.ok ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <p className="font-semibold">Амжилттай бүртгэгдлээ.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Link
                      className="inline-flex items-center rounded-md bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
                      href={`/quote/${result.quoteToken}`}
                    >
                      Урьдчилсан үнийн санал харах
                    </Link>
                    <Link
                      className="inline-flex items-center rounded-md border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                      href={`/order-status/${result.orderToken}`}
                    >
                      Төлөв харах
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
                  {result.message}
                </p>
              )
            ) : null}

            <button
              type="button"
              disabled={!canSubmit}
              onClick={onSubmit}
              className="inline-flex items-center justify-center rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              {submitting ? "Илгээж байна..." : "Илгээх"}
            </button>
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <h2 className="text-lg font-semibold text-slate-900">Урьдчилсан дүн</h2>
          <p className="mt-2 text-sm text-slate-600">
            Энэ нь урьдчилсан тооцоо. Үйлдвэрийн баталгаажуулалтын дараа эцсийн үнийн санал илгээгдэнэ.
          </p>
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Нийт дүн</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{formatMnt(totals.subtotalMnt)}</p>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Tee/Cross дээр хэлбэр (subtype) заавал сонгоно.
          </p>
        </aside>
      </div>
    </section>
  );
}

