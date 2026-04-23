export default function Loading() {
  return (
    <section className="grid gap-6">
      <div className="h-8 w-72 rounded-lg bg-slate-200/70" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <div className="h-6 w-40 rounded bg-slate-200/60" />
          <div className="mt-4 grid gap-2">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className="h-4 rounded bg-slate-200/60" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <div className="h-6 w-40 rounded bg-slate-200/60" />
          <div className="mt-4 grid gap-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-9 rounded bg-slate-200/60" />
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <div className="h-6 w-40 rounded bg-slate-200/60" />
        <div className="mt-4 grid gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-5 rounded bg-slate-200/60" />
          ))}
        </div>
      </div>
    </section>
  );
}

