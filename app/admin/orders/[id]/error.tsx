"use client";

export default function Error(props: { error: Error; reset: () => void }) {
  return (
    <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
      <p className="font-semibold">Алдаа гарлаа. Дахин оролдоно уу.</p>
      <p className="mt-2 text-xs opacity-80">{props.error.message}</p>
      <button
        type="button"
        onClick={props.reset}
        className="mt-4 rounded-md bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600"
      >
        Retry
      </button>
    </section>
  );
}

