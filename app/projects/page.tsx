const projects = [
  {
    name: "Эрдэнэт үйлдвэрийн конвейерын автомат удирдлага",
    scope: "Хяналтын самбар, мэдрэгчийн интеграц, операторын сургалт",
    status: "Дууссан",
  },
  {
    name: "Агуулахын дотоод логистикийн шинэчлэл",
    scope: "Автомат шугам, баглаа боодлын цэгийн бүтээмжийн өсөлт",
    status: "Хэрэгжиж буй",
  },
  {
    name: "Эрчим хүчний түгээх зангилааны модернизаци",
    scope: "Хуваарилах самбар солих, мониторингийн систем нэвтрүүлэх",
    status: "Дууссан",
  },
];

export default function ProjectsPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-slate-900">Төслүүд</h1>
      <p className="mt-2 text-slate-600">Салбар бүрийн хэрэгцээнд тохирсон гол гүйцэтгэлүүд.</p>
      <div className="mt-6 space-y-4">
        {projects.map((project) => (
          <article key={project.name} className="rounded-xl border border-slate-300 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">{project.name}</h2>
              <span className="rounded bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800">
                {project.status}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-600">{project.scope}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
