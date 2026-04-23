import Image from "next/image";
import Link from "next/link";

function IconTarget(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10z" />
      <path d="M12 18a6 6 0 1 0-6-6 6 6 0 0 0 6 6z" />
      <path d="M12 14a2 2 0 1 0-2-2 2 2 0 0 0 2 2z" />
    </svg>
  );
}

function IconEye(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <path d="M12 15a3 3 0 1 0-3-3 3 3 0 0 0 3 3z" />
    </svg>
  );
}

function IconQuality(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M12 2l7 4v6c0 5-3 9-7 10-4-1-7-5-7-10V6l7-4z" />
      <path d="M9 12l2 2 4-5" />
    </svg>
  );
}

function IconResponsibility(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M12 22a8 8 0 1 0-8-8" />
      <path d="M4 14v2a6 6 0 0 0 6 6h2" />
      <path d="M12 6v6l4 2" />
      <path d="M20 8l2-2" />
    </svg>
  );
}

function IconSafety(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M12 2l7 4v6c0 5-3 9-7 10-4-1-7-5-7-10V6l7-4z" />
      <path d="M12 7v6" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function IconInnovation(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12c.7.6 1 1.2 1 2h6c0-.8.3-1.4 1-2A7 7 0 0 0 12 2z" />
    </svg>
  );
}

function IconSustainability(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M21 3c-7 1-12 6-13 13-1.3-1.1-3-1.8-5-2 1.2 4.2 5 7 9.5 7 5.3 0 9.5-4.2 9.5-9.5 0-3.4-1.7-6.5-1-8.5z" />
      <path d="M9 15c2-1 4-3 5-6" />
    </svg>
  );
}

function IconFactory(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M3 21V10l6 3V10l6 3V8l6 3v10H3z" />
      <path d="M7 21v-4" />
      <path d="M11 21v-4" />
      <path d="M15 21v-4" />
    </svg>
  );
}

function IconCheck(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function IconWrench(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M21 6.5a5 5 0 0 1-6.9 4.6L8.2 17l-2.2 2.2a1.6 1.6 0 0 1-2.3 0 1.6 1.6 0 0 1 0-2.3L6 14.7l5.8-5.9A5 5 0 0 1 17.5 3L15 5.5l3.5 3.5L21 6.5z" />
    </svg>
  );
}

function IconLayers(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M12 2l10 6-10 6L2 8l10-6z" />
      <path d="M2 16l10 6 10-6" />
      <path d="M2 12l10 6 10-6" />
    </svg>
  );
}

function IconHardHat(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M4 15v-1a8 8 0 0 1 16 0v1" />
      <path d="M3 15h18" />
      <path d="M6 15v6" />
      <path d="M18 15v6" />
      <path d="M12 6v4" />
    </svg>
  );
}

function IconHandshake(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M7 12l2-2a3 3 0 0 1 4.2 0l1.2 1.2" />
      <path d="M3 10l4-4 6 6" />
      <path d="M21 10l-4-4-6 6" />
      <path d="M8 14l-1 1a2 2 0 0 0 0 3" />
      <path d="M16 14l1 1a2 2 0 0 1 0 3" />
      <path d="M10 16l1 1" />
      <path d="M14 16l-1 1" />
    </svg>
  );
}

export default function AboutPage() {
  const values = [
    {
      title: "Чанар",
      text: "Бүтээгдэхүүн, үйлчилгээ бүрдээ стандарт, нарийвчлал, найдвартай байдлыг эрхэмлэнэ.",
      icon: IconQuality,
    },
    {
      title: "Хариуцлага",
      text: "Амлалт, хугацаа, гүйцэтгэл бүртээ эзэн болж ажиллана.",
      icon: IconResponsibility,
    },
    {
      title: "Аюулгүй байдал",
      text: "Үйлдвэрлэл, угсралтын бүхий л шатанд аюулгүй ажиллагааг чанд мөрдөнө.",
      icon: IconSafety,
    },
    {
      title: "Инновац",
      text: "Шинэлэг технологи, дэвшилтэт шийдлийг тасралтгүй нэвтрүүлнэ.",
      icon: IconInnovation,
    },
    {
      title: "Тогтвортой хөгжил",
      text: "Үндэсний үйлдвэрлэл, урт хугацааны үнэ цэнэ, ногоон ирээдүйг дэмжинэ.",
      icon: IconSustainability,
    },
  ];

  const reasons = [
    {
      title: "Үндэсний үйлдвэрлэл",
      text: "Бид дотоодын үйлдвэрлэлд тулгуурлан хэрэглэгчийн хэрэгцээ, төслийн онцлогт нийцсэн салхивч, агааржуулалтын шийдлийг санал болгодог.",
      icon: IconFactory,
    },
    {
      title: "Чанартай бүтээгдэхүүн",
      text: "Үйлдвэрлэлийн бүх үе шатанд стандарт, нарийвчлал, чанарын хяналтыг эрхэмлэн ажилладаг.",
      icon: IconCheck,
    },
    {
      title: "Мэргэжлийн угсралт",
      text: "Туршлагатай хамт олон инженерийн зөв шийдэлд үндэслэн угсралтын ажлыг найдвартай, үр дүнтэй гүйцэтгэдэг.",
      icon: IconWrench,
    },
    {
      title: "Цогц үйлчилгээ",
      text: "Зураг төсөл, үйлдвэрлэл, нийлүүлэлт, угсралт хүртэлх цогц үйлчилгээг нэг дороос хүргэнэ.",
      icon: IconLayers,
    },
    {
      title: "Аюулгүй ажиллагаа",
      text: "Бид үйлдвэрлэл болон угсралтын ажлын бүхий л шатанд аюулгүй ажиллагааг нэн тэргүүнд тавьдаг.",
      icon: IconHardHat,
    },
    {
      title: "Хариуцлагатай хамтын ажиллагаа",
      text: "Хугацаа, амлалт, гүйцэтгэл бүртээ хариуцлагатай байж, харилцагчийн итгэлийг урт хугацаанд эрхэмлэн ажилладаг.",
      icon: IconHandshake,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-900/5">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -inset-24 bg-[radial-gradient(70%_55%_at_15%_15%,rgba(59,130,246,0.18),transparent_60%),radial-gradient(60%_50%_at_90%_35%,rgba(2,132,199,0.10),transparent_60%)]" />
          <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(148,163,184,0.18)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:30px_30px]" />
        </div>

        <div className="relative grid gap-8 md:grid-cols-2 md:items-center">
          <div className="flex flex-col md:justify-center"><h1 className="text-[1.9rem] font-bold tracking-tight text-slate-900 sm:text-[2.45rem]">
              Бидний тухай
            </h1>
            <p className="mt-4 max-w-lg justify-text text-sm leading-7 text-slate-700 sm:text-base">
              Инженерийн нарийвчлал, чанарын хяналт, аюулгүй ажиллагаанд тулгуурлан
              үйлдвэрлэлээс угсралт хүртэлх шийдлийг нэг стандартын дагуу хэрэгжүүлдэг
              үндэсний хамт олон.
            </p>

            <div className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
              {["Чанартай үйлдвэрлэл", "Инженерийн шийдэл", "Мэргэжлийн угсралт"].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/70 px-3 py-2 shadow-sm shadow-slate-900/5"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-400/90" />
                  <span className="font-semibold text-slate-800">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-900/20 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
              >
                Үнийн санал авах
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/60 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
              >
                Холбоо барих
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-900/5 shadow-sm shadow-slate-900/10 md:self-center">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
              <div className="absolute inset-0 bg-gradient-to-l from-slate-950/70 via-slate-950/15 to-transparent" />
              <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_30%,rgba(0,0,0,0),rgba(0,0,0,0.25))]" />
              <div className="absolute inset-0 bg-slate-950/10" />
            </div>

            <div className="relative h-[200px] w-full sm:h-[240px] md:h-[260px] lg:h-[300px]">
              <Image
                src="/images/duct.png"
                alt="Салхивч хоолойн үйлдвэрлэл, угсралтын ажил"
                fill
                sizes="(min-width: 1024px) 480px, (min-width: 768px) 40vw, 100vw"
                className="object-cover saturate-75 contrast-95"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6">
        <article className="rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-sm shadow-slate-900/5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-slate-900">Танилцуулга</h2>
            <span className="h-[3px] w-10 rounded-full bg-amber-400/70" aria-hidden="true" />
          </div>
          <p className="mt-4 justify-text text-sm leading-7 text-slate-700 sm:text-base">
            Нью Тех Вен ХХК нь салхивч, агааржуулалтын хоолой үйлдвэрлэл, угсралтын
            чиглэлээр үйл ажиллагаа явуулдаг үндэсний компани юм. Бид чанартай
            үйлдвэрлэл, инженерийн оновчтой шийдэл, мэргэжлийн угсралтад тулгуурлан
            харилцагчдадаа найдвартай, үр ашигтай, стандартын шаардлага хангасан
            үйлчилгээг хүргэхийг зорин ажилладаг.
          </p>
          <p className="mt-4 justify-text text-sm leading-7 text-slate-700 sm:text-base">
            Манай хамт олон барилга байгууламжийн онцлог, хэрэглэгчийн хэрэгцээ
            шаардлагад нийцсэн агааржуулалтын цогц шийдлийг санал болгож, үйлдвэрлэлээс
            угсралт хүртэлх бүхий л үе шатанд чанар, аюулгүй байдал, хариуцлагыг
            эрхэмлэдэг. Бид үндэсний үйлдвэрлэлд тулгуурлан орчин үеийн технологи,
            дэвшилтэт шийдлийг үйл ажиллагаандаа нэвтрүүлж, эрүүл агаарын орчин
            бүрдүүлэхэд бодит хувь нэмэр оруулахыг зорьдог.
          </p>
        </article>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="group rounded-2xl border border-slate-200 bg-white/90 p-7 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/10">
            <div className="flex items-start gap-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-blue-700">
                <IconTarget className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Эрхэм зорилго</h3>
                <p className="mt-2 justify-text text-sm leading-7 text-slate-700">
                  Чанартай үйлдвэрлэл, инженерийн оновчтой шийдэл, мэргэжлийн угсралтаар
                  эрүүл, аюулгүй, тав тухтай орчныг бүрдүүлнэ.
                </p>
              </div>
            </div>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white/90 p-7 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/10">
            <div className="flex items-start gap-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-blue-700">
                <IconEye className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900">Алсын хараа</h3>
                <p className="mt-2 justify-text text-sm leading-7 text-slate-700">
                  Үндэсний үйлдвэрлэлд тулгуурлан дэвшилтэт шийдлээр тогтвортой ирээдүйн
                  үнэ цэнийг бүтээнэ.
                </p>
              </div>
            </div>
          </div>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-sm shadow-slate-900/5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-slate-900">Үнэт зүйлс</h2>
            <span className="h-[3px] w-10 rounded-full bg-amber-400/70" aria-hidden="true" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/60 hover:shadow-md hover:shadow-slate-900/10"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    </div>
                  </div>
                  <p className="mt-3 justify-text text-sm leading-6 text-slate-700">{item.text}</p>
                </div>
              );
            })}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-sm shadow-slate-900/5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-slate-900">Биднийг сонгох шалтгаан</h2>
            <span className="h-[3px] w-10 rounded-full bg-amber-400/70" aria-hidden="true" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/60 hover:shadow-md hover:shadow-slate-900/10"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-blue-700">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-2 justify-text text-sm leading-7 text-slate-700">{item.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

      </div>
    </section>
  );
}