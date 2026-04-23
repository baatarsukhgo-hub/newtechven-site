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

export function ProductRowEditor(props: {
  product: {
    id: string;
    categoryId: string;
    name: string;
    slug: string;
    code: string | null;
    productType: string | null;
    unit: string | null;
    sortOrder: number;
    description: string | null;
    active: number;
  };
  categories: Array<{ id: string; name: string }>;
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(props.product.name);
  const [slug, setSlug] = useState(props.product.slug);
  const [categoryId, setCategoryId] = useState(props.product.categoryId);
  const [code, setCode] = useState(props.product.code ?? "");
  const [productType, setProductType] = useState(props.product.productType ?? "");
  const [unit, setUnit] = useState(props.product.unit ?? "");
  const [sortOrder, setSortOrder] = useState(String(props.product.sortOrder ?? 0));
  const [description, setDescription] = useState(props.product.description ?? "");
  const [active, setActive] = useState(props.product.active ? true : false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);

  const canSave = useMemo(() => {
    if (props.disabled || busy) return false;
    if (!name.trim()) return false;
    if (!slug.trim()) return false;
    if (!categoryId) return false;
    const s = Number(sortOrder);
    return Number.isFinite(s);
  }, [props.disabled, busy, name, slug, categoryId, sortOrder]);

  const onSave = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await postJson(`/api/admin/products/${props.product.id}`, {
        name: name.trim(),
        slug: slug.trim(),
        categoryId,
        code: code.trim() ? code.trim() : null,
        productType: productType.trim() ? productType.trim() : null,
        unit: unit.trim() ? unit.trim() : null,
        sortOrder: Number(sortOrder),
        description: description.trim() ? description.trim() : null,
        active,
      });
      setResult(r);
      if (r && r.ok) window.location.reload();
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          disabled={props.disabled}
          onClick={() => setEditing(true)}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed"
        >
          Засах
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
          placeholder="Нэр"
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
          placeholder="Slug"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
        >
          {props.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
          placeholder="Code"
        />
        <input
          value={productType}
          onChange={(e) => setProductType(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
          placeholder="Product type (ROUND/RECT)"
        />
        <input
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
          placeholder="Нэгж (ж: ш)"
        />
        <input
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
          placeholder="Sort"
        />
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Идэвхтэй
        </label>
      </div>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-blue-500 focus:ring"
        placeholder="Тайлбар"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!canSave}
          onClick={onSave}
          className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {busy ? "..." : "Хадгалах"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setEditing(false)}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed"
        >
          Болих
        </button>
        {result ? (
          result.ok ? (
            <span className="text-xs font-semibold text-emerald-700">OK</span>
          ) : (
            <span className="text-xs text-rose-700">{result.message}</span>
          )
        ) : null}
      </div>
    </div>
  );
}

