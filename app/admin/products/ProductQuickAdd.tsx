"use client";

import { useMemo, useState } from "react";

type ActionResult = { ok: true } | { ok: false; message: string } | null;

async function postJson(body: unknown) {
  const response = await fetch("/api/admin/products", {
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

export function ProductQuickAdd(props: { categories: Array<{ id: string; name: string }> }) {
  const [categoryId, setCategoryId] = useState(props.categories[0]?.id ?? "");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);

  const canSubmit = useMemo(() => !busy && categoryId && name.trim().length > 1 && slug.trim().length > 1, [busy, categoryId, name, slug]);

  const onSubmit = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await postJson({ categoryId, name: name.trim(), slug: slug.trim() });
      setResult(r);
      if (r && r.ok) window.location.reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
      <h2 className="text-lg font-semibold text-slate-900">Шинэ бүтээгдэхүүн нэмэх</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Ангилал</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          >
            {props.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Нэр</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
            placeholder="Ж: Бөөрөнхий хоолой (стандарт)"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Slug</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
            placeholder="Ж: round-duct-standard"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="button"
            disabled={!canSubmit}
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

