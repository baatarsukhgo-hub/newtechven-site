import Link from "next/link";
import { ImageCarousel } from "./components/ImageCarousel";
import { ImageStripCarousel } from "./components/ImageStripCarousel";
import { ClientLogosSection } from "./components/ClientLogosSection";

function IconAutomation(props: { className?: string }) {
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
      <path d="M8 3h8v4H8z" />
      <path d="M12 7v3" />
      <path d="M6 14h12" />
      <path d="M8 14v6" />
      <path d="M16 14v6" />
      <path d="M5 10h14v4H5z" />
    </svg>
  );
}

function IconDraft(props: { className?: string }) {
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
      <path d="M7 3h8l2 2v16H7z" />
      <path d="M15 3v4h4" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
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

function IconTruck(props: { className?: string }) {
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
      <path d="M3 7h11v10H3z" />
      <path d="M14 10h4l3 3v4h-7z" />
      <path d="M7 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
      <path d="M18 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
    </svg>
  );
}

function IconShield(props: { className?: string }) {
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

function IconClock(props: { className?: string }) {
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
      <path d="M12 6v6l4 2" />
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

function IconBulb(props: { className?: string }) {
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

function IconLeaf(props: { className?: string }) {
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

const services = [
  { title: "Үйлдвэрийн автоматжуулалт", icon: IconAutomation },
  { title: "Инженерийн зураг төсөл", icon: IconDraft },
  { title: "Суурилуулалт ба засвар үйлчилгээ", icon: IconWrench },
  { title: "Тоног төхөөрөмжийн нийлүүлэлт", icon: IconTruck },
];

const values = [
  {
    title: "Чанар",
    text: "Бүтээгдэхүүн, үйлчилгээ бүрдээ стандарт, нарийвчлал, найдвартай байдлыг эрхэмлэнэ.",
    icon: IconShield,
  },
  {
    title: "Хариуцлага",
    text: "Амлалт, хугацаа, гүйцэтгэл бүртээ эзэн болж ажиллана.",
    icon: IconClock,
  },
  {
    title: "Аюулгүй байдал",
    text: "Үйлдвэрлэл, угсралтын бүхий л шатанд аюулгүй ажиллагааг чанд мөрдөнө.",
    icon: IconSafety,
  },
  {
    title: "Инновац",
    text: "Шинэлэг технологи, дэвшилтэт шийдлийг тасралтгүй нэвтрүүлнэ.",
    icon: IconBulb,
  },
  {
    title: "Тогтвортой хөгжил",
    text: "Үндэсний үйлдвэрлэл, урт хугацааны үнэ цэнэ, ногоон ирээдүйг дэмжинэ.",
    icon: IconLeaf,
  },
];

const heroSlides = [
  { src: "/nuur%201.png", alt: "Нүүр зураг 1" },
  { src: "/nuur%202.png", alt: "Нүүр зураг 2" },
  { src: "/nuur%203.png", alt: "Нүүр зураг 3" },
  { src: "/nuur%204.png", alt: "Нүүр зураг 4" },
  { src: "/nuur%205.png", alt: "Нүүр зураг 5" },
  { src: "/nuur%206.png", alt: "Нүүр зураг 6" },
];

const productSlides = [
  { src: "/images/product/Durvuljin%20hooloi.png", alt: "Тэгш өнцөгт хоолой" },
  { src: "/images/product/buurunhii%20hooloi.png", alt: "Спирал хоолой" },
  { src: "/images/product/dulaalgatai%20hooloi.png", alt: "Дулаалгатай хоолой" },
  { src: "/images/product/holboh%20heregsel.png", alt: "Холбох хэрэгсэл" },
  { src: "/images/product/hairtsag.png", alt: "Бүх төрлийн хайрцаг" },
  { src: "/images/product/busad.png", alt: "Бусад" },
];

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/10">
        <ImageCarousel
          images={heroSlides}
          intervalMs={4500}
          variant="slide"
          showControls={false}
          className="h-72 sm:h-[420px]"
          imageClassName="object-cover"
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <div className="flex items-center justify-between">
          <h2 className="relative text-xl font-semibold text-slate-900 after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-full after:bg-amber-400/80">
            Үнэт зүйлс
          </h2>
        </div>
        <p className="mt-4 max-w-2xl text-sm text-slate-700">
            Манай үйл ажиллагааны суурь зарчим, инженерийн соёл, харилцагчийн итгэлийн үндэс.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:shadow-md hover:shadow-slate-900/10"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-blue-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-700">{item.text}</p>
                </div>
              );
            })}
          </div>
      </section>

      <section className="relative overflow-hidden rounded-2xl border border-slate-200/10 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 text-slate-100 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between">
          <h2 className="relative text-xl font-semibold text-slate-100 after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-full after:bg-amber-300/80">
            Үйлчилгээ
          </h2>
          <Link href="/services" className="text-sm font-medium text-blue-200 hover:text-blue-100">
            Дэлгэрэнгүй
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="group rounded-xl border border-white/10 bg-white/95 p-5 text-slate-900 shadow-sm shadow-black/20 transition hover:-translate-y-0.5 hover:border-blue-200/40 hover:shadow-md hover:shadow-black/25"
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-700 transition group-hover:border-amber-300 group-hover:bg-amber-50">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{service.title}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="relative text-xl font-semibold text-slate-900 after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-full after:bg-amber-400/80">
            Бүтээгдэхүүн
          </h2>
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Бүгдийг харах
          </Link>
        </div>

        <div className="mt-5">
          <ImageStripCarousel
            images={productSlides.map((p) => ({ src: p.src, label: p.alt, href: "/products" }))}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5"
          />
        </div>
      </section>

      <ClientLogosSection />

      <section className="rounded-xl border border-slate-300 bg-blue-50 p-6">
        <h2 className="text-xl font-semibold text-slate-900">Холбоо барих</h2>
        <p className="mt-2 text-slate-700">Төслийн шаардлагаа илгээж, шуурхай зөвлөгөө аваарай.</p>
        <div className="mt-4 text-sm text-slate-700">
          <p>Утас: 9919-4123, 9927-8374</p>
          <p>Имэйл: Sales@newtechven.com</p>
          <p>Хаяг: Монгол улс, Улаанбаатар хот, Хан-Уул дүүрэг, 2-р хороо, Чингисийн өргөн чөлөө, 85Б байр</p>
        </div>
        <Link
          href="/contact"
          className="mt-5 inline-block rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Мессеж илгээх
        </Link>
      </section>
    </div>
  );
}
