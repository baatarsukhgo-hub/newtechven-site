export default function Loading() {
  return (
    <section className="grid gap-6">
      <div className="h-8 w-48 rounded-lg bg-slate-200/70" />
      <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm shadow-slate-900/5">
        <div className="grid gap-3 md:grid-cols-12">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className={"h-9 rounded-md bg-slate-200/60 " + (idx === 4 ? "md:col-span-1" : "md:col-span-2")} />
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="grid grid-cols-6 gap-3 px-4 py-3">
              {Array.from({ length: 6 }).map((__, j) => (
                <div key={j} className="h-5 rounded bg-slate-200/60" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

