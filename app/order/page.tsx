import Link from "next/link";

export default function OrderLandingPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Захиалга</h1>
      <p className="mt-2 max-w-3xl text-slate-700">
        Доорх төрлөөс сонгож захиалга/үнийн хүсэлтээ илгээнэ үү.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Link
          href="/order/round"
          className="group rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Авто үнэ</p>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">Бөөрөнхий хоолойн захиалга</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Үнэ автоматаар бодогдож, урьдчилсан нийт дүнг шууд харуулна.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition group-hover:text-blue-600">
            Захиалга бөглөх <span aria-hidden="true">→</span>
          </div>
        </Link>

        <Link
          href="/order/rect"
          className="group rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Үнийн хүсэлт</p>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">Дөрвөлжин хоолойн үнийн хүсэлт</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Үнэ шууд гарахгүй. Үйлдвэрээс боломж, хугацаа, үнийг баталгаажуулна.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition group-hover:text-blue-600">
            Хүсэлт илгээх <span aria-hidden="true">→</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
