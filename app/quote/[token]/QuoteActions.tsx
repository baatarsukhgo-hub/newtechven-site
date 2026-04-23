"use client";

import { useState } from "react";

export function QuoteActions(props: { token: string; canRespond: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [result, setResult] = useState<null | { ok: true } | { ok: false; message: string }>(null);

  const respond = async (action: "approve" | "decline") => {
    setResult(null);
    setBusy(action);
    try {
      const response = await fetch(`/api/public/quote/${props.token}/respond`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, note }),
      });
      const data = (await response.json().catch(() => null)) as unknown;
      if (!response.ok || !data || typeof data !== "object" || !("ok" in data) || (data as { ok?: unknown }).ok !== true) {
        const msg =
          data && typeof data === "object" && "error" in data && typeof (data as { error?: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Алдаа гарлаа.";
        setResult({ ok: false, message: msg });
        return;
      }
      setResult({ ok: true });
      window.location.reload();
    } catch {
      setResult({ ok: false, message: "Сүлжээний алдаа." });
    } finally {
      setBusy(null);
    }
  };

  if (!props.canRespond) return null;

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-900">Зөвшөөрөх эсэх</p>
      <p className="mt-1 text-sm text-slate-600">Зөвшөөрсөн тохиолдолд нэхэмжлэл үүсч илгээгдэнэ.</p>

      <div className="mt-3">
        <label className="mb-1 block text-sm font-medium text-slate-700">Тайлбар (заавал биш)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => respond("approve")}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {busy === "approve" ? "..." : "Зөвшөөрөх"}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => respond("decline")}
          className="rounded-md bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {busy === "decline" ? "..." : "Татгалзах"}
        </button>
      </div>

      {result ? (
        result.ok ? (
          <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            Амжилттай.
          </p>
        ) : (
          <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{result.message}</p>
        )
      ) : null}
    </div>
  );
}

