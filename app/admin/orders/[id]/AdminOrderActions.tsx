"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { orderStatusLabel, type OrderStatus } from "@/lib/domain";

type ActionResult = { ok: true } | { ok: false; message: string } | null;

function sanitizeNumberText(value: string) {
  return value.replace(/[^\d.,\s-]/g, "");
}

function parseNumberText(value: string) {
  const normalized = value.replace(/[,\s]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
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
  if ("ok" in data && (data as { ok: unknown }).ok === true) return { ok: true as const };
  if ("error" in data && typeof (data as { error?: unknown }).error === "string") {
    return { ok: false as const, message: (data as { error: string }).error };
  }
  return { ok: false as const, message: "Алдаа гарлаа. Дахин оролдоно уу." };
}

export function AdminOrderActions(props: {
  orderId: string;
  status: OrderStatus;
  orderType: "ROUND" | "RECT";
  permissions: {
    canConfirmQuote: boolean;
    canSendQuote: boolean;
    canApproveOnBehalf: boolean;
    canGenerateInvoice: boolean;
    canUpdateProduction: boolean;
  };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [leadTimeDaysText, setLeadTimeDaysText] = useState<string>("");
  const [confirmedTotalText, setConfirmedTotalText] = useState<string>("");
  const [onBehalfReason, setOnBehalfReason] = useState<string>("");
  const [handoverName, setHandoverName] = useState<string>("");
  const [handoverPhone, setHandoverPhone] = useState<string>("");
  const [handoverAt, setHandoverAt] = useState<string>("");
  const [result, setResult] = useState<ActionResult>(null);

  const disabled = busy !== null || isPending;

  const confirmHelp = useMemo(() => {
    if (props.orderType === "ROUND") {
      return "Бөөрөнхий: урьдчилсан тооцоог үйлдвэр баталгаажуулж, харилцагчийн зөвшөөрөл хүлээх төлөвт шилжүүлнэ.";
    }
    return "Дөрвөлжин: нийт үнийг гараар оруулаад баталгаажуулна (энэ MVP-д мөр тус бүрийн үнийг оруулахгүй).";
  }, [props.orderType]);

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

  const leadTimeDays = leadTimeDaysText.trim() ? parseNumberText(leadTimeDaysText.trim()) : null;
  const confirmedTotalMnt = confirmedTotalText.trim() ? parseNumberText(confirmedTotalText.trim()) : null;
  const rectTotalOk = props.orderType !== "RECT" || (confirmedTotalMnt !== null && confirmedTotalMnt > 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
      <h2 className="text-lg font-semibold text-slate-900">Үйлдлүүд</h2>
      <p className="mt-2 text-sm text-slate-600">
        Одоогийн төлөв: <span className="font-semibold text-slate-900">{orderStatusLabel(props.status)}</span>
      </p>

      <div className="mt-4 grid gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Тайлбар / тэмдэглэл (заавал биш)</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
            placeholder="Үйлдвэрийн тайлбар, нөхцөл..."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Хугацаа (өдөр, заавал биш)</label>
            <input
              value={leadTimeDaysText}
              inputMode="numeric"
              onChange={(e) => setLeadTimeDaysText(sanitizeNumberText(e.target.value))}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              placeholder="Ж: 3"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Нийт үнэ (₮) {props.orderType === "RECT" ? "(шаардлагатай)" : "(заавал биш)"}
            </label>
            <input
              value={confirmedTotalText}
              inputMode="numeric"
              onChange={(e) => setConfirmedTotalText(sanitizeNumberText(e.target.value))}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
              placeholder="Ж: 250000"
            />
            {props.orderType === "RECT" && !rectTotalOk ? (
              <p className="mt-1 text-xs text-rose-700">Дөрвөлжин захиалгад нийт үнэ заавал.</p>
            ) : null}
          </div>
        </div>

        <p className="text-xs text-slate-500">{confirmHelp}</p>

        {props.permissions.canApproveOnBehalf ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <label className="mb-1 block text-sm font-medium text-amber-900">Харилцагчийн өмнөөс зөвшөөрөх шалтгаан (заавал)</label>
            <textarea
              value={onBehalfReason}
              onChange={(e) => setOnBehalfReason(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-amber-400 focus:ring"
              placeholder="Ж: Харилцагч утсаар зөвшөөрсөн, баталгаажуулсан..."
            />
          </div>
        ) : null}

        <div className="mt-2 flex flex-wrap gap-2">
          {props.permissions.canConfirmQuote ? (
            <button
              type="button"
              disabled={disabled || !rectTotalOk}
              onClick={() =>
                run("confirm", () =>
                  postJson(`/api/admin/orders/${props.orderId}/confirm-quote`, {
                    note,
                    leadTimeDays,
                    confirmedTotalMnt,
                  }),
                )
              }
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {busy === "confirm" ? "..." : "Quote баталгаажуулах"}
            </button>
          ) : null}

          {props.permissions.canSendQuote ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => run("sendQuote", () => postJson(`/api/admin/orders/${props.orderId}/send-quote`, { note }))}
              className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {busy === "sendQuote" ? "..." : "Quote линк илгээх"}
            </button>
          ) : null}

          {props.permissions.canApproveOnBehalf ? (
            <button
              type="button"
              disabled={disabled || onBehalfReason.trim().length < 3}
              onClick={() =>
                run("approveStaff", () =>
                  postJson(`/api/admin/orders/${props.orderId}/approve-on-behalf`, { reason: onBehalfReason }),
                )
              }
              className="rounded-md bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-400"
              title={onBehalfReason.trim().length < 3 ? "Шалтгаан бичнэ үү." : undefined}
            >
              {busy === "approveStaff" ? "..." : "Ажилтан өмнөөс зөвшөөрөх"}
            </button>
          ) : null}

          {props.permissions.canGenerateInvoice ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => run("invoice", () => postJson(`/api/admin/orders/${props.orderId}/generate-invoice`, { note }))}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {busy === "invoice" ? "..." : "Нэхэмжлэл үүсгэх/илгээх"}
            </button>
          ) : null}
        </div>

        {props.permissions.canUpdateProduction ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Үйлдвэрлэл / зарлага</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => run("production", () => postJson(`/api/admin/orders/${props.orderId}/mark-in-production`, { note }))}
                className="rounded-md bg-orange-700 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {busy === "production" ? "..." : "Үйлдвэрлэлд"}
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => run("ready", () => postJson(`/api/admin/orders/${props.orderId}/mark-ready`, { note }))}
                className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-600 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {busy === "ready" ? "..." : "Бэлэн болсон"}
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => run("released", () => postJson(`/api/admin/orders/${props.orderId}/mark-released`, { note }))}
                className="rounded-md bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {busy === "released" ? "..." : "Бараа гарсан"}
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => run("dispatch", () => postJson(`/api/admin/orders/${props.orderId}/generate-dispatch`, { note }))}
                className="rounded-md bg-fuchsia-700 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-600 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {busy === "dispatch" ? "..." : "Зарлагын баримт үүсгэх/илгээх"}
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">Хүлээлцсэн (handover)</p>
              <p className="mt-1 text-xs text-slate-600">HANDOVER_COMPLETED төлөвт шилжүүлэх үед мэдээлэл хадгална.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Хүлээн авсан хүн</label>
                  <input
                    value={handoverName}
                    onChange={(e) => setHandoverName(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Утас</label>
                  <input
                    value={handoverPhone}
                    inputMode="tel"
                    onChange={(e) => setHandoverPhone(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700">Огноо (ISO, заавал биш)</label>
                  <input
                    value={handoverAt}
                    onChange={(e) => setHandoverAt(e.target.value)}
                    placeholder="Ж: 2026-04-22T10:30:00"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                  />
                </div>
              </div>
              <div className="mt-3">
                <button
                  type="button"
                  disabled={disabled || handoverName.trim().length < 2 || handoverPhone.trim().length < 6}
                  onClick={() =>
                    run("handover", () =>
                      postJson(`/api/admin/orders/${props.orderId}/handover-completed`, {
                        handoverName,
                        handoverPhone,
                        handoverAt: handoverAt.trim() ? handoverAt.trim() : null,
                        note,
                      }),
                    )
                  }
                  className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {busy === "handover" ? "..." : "Хүлээлцсэн (дуусгах)"}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {result ? (
          result.ok ? (
            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Амжилттай.</p>
          ) : (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{result.message}</p>
          )
        ) : null}
      </div>
    </div>
  );
}

