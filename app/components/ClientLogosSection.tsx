import Image from "next/image";
import fs from "node:fs";
import path from "node:path";

type LogoItem = {
  src: string;
  alt: string;
};

function titleFromFilename(filename: string) {
  const base = filename.replace(/\.[^/.]+$/, "");
  return base
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getClientLogos(): LogoItem[] {
  const dir = path.join(process.cwd(), "public", "images", "hamtragch");
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .filter((name) => /\.(png|jpe?g|webp|gif|svg)$/i.test(name))
      .sort((a, b) => a.localeCompare(b));

    return files.map((name) => ({
      src: `/images/hamtragch/${encodeURIComponent(name)}`,
      alt: titleFromFilename(name) || "Лого",
    }));
  } catch {
    return [];
  }
}

export function ClientLogosSection() {
  const logos = getClientLogos();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Бидэнтэй хамтран ажилласан байгууллагууд</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Агааржуулалт, салхивч хоолойн үйлдвэрлэл, угсралтын ажил гүйцэтгэсэн байгууллагууд.
          </p>
        </div>
      </div>

      {logos.length === 0 ? (
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          Одоогоор лого олдсонгүй. `public/images/hamtragch` хавтсанд зураг байрлуулна уу.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {logos.map((logo) => (
            <div
              key={logo.src}
              className="group flex h-20 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-200/70 hover:shadow-md hover:shadow-slate-900/10 sm:h-24"
            >
              <div className="relative h-full w-full p-4">
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { value: "100+", label: "Харилцагч байгууллага" },
          { value: "200+", label: "Хийж гүйцэтгэсэн төсөл" },
          { value: "10+ жил", label: "Туршлага, итгэл" },
          { value: "Улс даяар", label: "Үйлчилгээ, нийлүүлэлт" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm shadow-slate-900/5"
          >
            <p className="text-lg font-semibold text-slate-900">{s.value}</p>
            <p className="mt-0.5 text-sm text-slate-600">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

