"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type RectItem = {
  id: string;
  rectType: string;
  widthMm: number;
  heightMm: number;
  lengthMm: number;
  thicknessMm: string;
  material: string;
  insulated: boolean;
  qty: number;
  note: string;
};

type RectForm = {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  items: RectItem[];
};

function newRowId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

const RECT_TYPES = [
  "Шулуун хоолой",
  "Эргэлт",
  "Шилжвэр",
  "Гуравлагч",
  "Тусгай хийц",
] as const;

export default function RectOrderPage() {
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<null | { ok: true; orderToken: string } | { ok: false; message: string }>(
    null,
  );

  const [form, setForm] = useState<RectForm>({
    companyName: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
    note: "",
    items: [
      {
        id: newRowId(),
        rectType: RECT_TYPES[0],
        widthMm: 0,
        heightMm: 0,
        lengthMm: 0,
        thicknessMm: "",
        material: "",
        insulated: false,
        qty: 1,
        note: "",
      },
    ],
  });

  const emailOk = useMemo(() => isValidEmail(form.email), [form.email]);
  const canSubmit = useMemo(() => {
    if (submitting) return false;
    if (!form.contactName.trim()) return false;
    if (!form.phone.trim()) return false;
    if (!emailOk) return false;
    if (form.items.length === 0) return false;
    for (const item of form.items) {
      if (!item.rectType.trim()) return false;
      if (!item.widthMm || !item.heightMm || !item.lengthMm) return false;
      if (!item.qty || item.qty <= 0) return false;
    }
    return true;
  }, [emailOk, form.contactName, form.items, form.phone, submitting]);

  const onSubmit = async () => {
    setResult(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/public/orders/rect", {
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
            rectType: item.rectType,
            widthMm: item.widthMm,
            heightMm: item.heightMm,
            lengthMm: item.lengthMm,
            thicknessMm: item.thicknessMm ? Number(item.thicknessMm) : null,
            material: item.material,
            insulated: item.insulated,
            qty: item.qty,
            note: item.note,
          })),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | null
        | { ok: true; orderToken: string }
        | { ok: false; error: string };

      if (!response.ok || !data) {
        setResult({ ok: false, message: "Алдаа гарлаа. Дараа дахин оролдоно уу." });
        return;
      }

      if ("ok" in data && data.ok) {
        setResult({ ok: true, orderToken: data.orderToken });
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
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Дөрвөлжин хоолойн үнийн хүсэлт</h1>
          <p className="mt-2 max-w-3xl leading-relaxed text-slate-700">
            Үнэ шууд гарахгүй. Үйлдвэр захиалгыг шалгаж боломж, хугацаа, үнийг баталгаажуулсны дараа үнийн санал
            танд линкээр илгээгдэнэ.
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

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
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
          <h2 className="text-lg font-semibold text-slate-900">Хүсэлтийн мөр</h2>
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({
                ...p,
                items: [
                  ...p.items,
                  {
                    id: newRowId(),
                    rectType: RECT_TYPES[0],
                    widthMm: 0,
                    heightMm: 0,
                    lengthMm: 0,
                    thicknessMm: "",
                    material: "",
                    insulated: false,
                    qty: 1,
                    note: "",
                  },
                ],
              }))
            }
            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Мөр нэмэх
          </button>
        </div>

        <div className="mt-4 grid gap-3">
          {form.items.map((item, idx) => (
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
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Төрөл</label>
                  <select
                    value={item.rectType}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, rectType: e.target.value } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                  >
                    {RECT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Өргөн (мм)</label>
                  <input
                    type="number"
                    min={1}
                    value={item.widthMm}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, widthMm: Number(e.target.value) } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Өндөр (мм)</label>
                  <input
                    type="number"
                    min={1}
                    value={item.heightMm}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, heightMm: Number(e.target.value) } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Урт (мм)</label>
                  <input
                    type="number"
                    min={1}
                    value={item.lengthMm}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, lengthMm: Number(e.target.value) } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Тоо</label>
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, qty: Number(e.target.value) } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                  />
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Зузаан (мм)</label>
                  <input
                    value={item.thicknessMm}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, thicknessMm: e.target.value } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                    placeholder="Ж: 0.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Материал (заавал биш)</label>
                  <input
                    value={item.material}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, material: e.target.value } : x)),
                      }))
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                    placeholder="Ж: GI"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={item.insulated}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        items: p.items.map((x) => (x.id === item.id ? { ...x, insulated: e.target.checked } : x)),
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Дулаалгатай
                </label>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Тайлбар (заавал биш)</label>
                <input
                  value={item.note}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      items: p.items.map((x) => (x.id === item.id ? { ...x, note: e.target.value } : x)),
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
                  placeholder="Ж: онцгой шаардлага"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {result ? (
            result.ok ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">Амжилттай бүртгэгдлээ.</p>
                <div className="mt-2 flex flex-wrap gap-2">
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
    </section>
  );
}

