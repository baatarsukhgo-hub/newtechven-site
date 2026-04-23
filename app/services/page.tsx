const serviceItems = [
  {
    title: "Инженерийн зураг төсөл",
    detail: "Үйлдвэр, агуулах, техник технологийн дэд бүтцийн иж бүрэн зураг төсөл.",
  },
  {
    title: "Суурилуулалт ба угсралт",
    detail: "Тоног төхөөрөмжийн угсралт, туршилт, ашиглалтад хүлээлгэн өгөх үйлчилгээ.",
  },
  {
    title: "Засвар үйлчилгээ",
    detail: "Урьдчилан сэргийлэх засвар, оношилгоо, сэлбэгийн тогтвортой нийлүүлэлт.",
  },
  {
    title: "Автоматжуулалт",
    detail: "Удирдлагын систем, хяналтын самбар, процесс оновчлолын шийдэл.",
  },
];

export default function ServicesPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-slate-900">Үйлчилгээ</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Нью Тех Вен ХХК нь үйлдвэрлэл, эрчим хүч, барилгын салбарын хэрэгцээнд
        нийцсэн инженерийн мэргэжлийн үйлчилгээг үзүүлдэг.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {serviceItems.map((item) => (
          <article key={item.title} className="rounded-xl border border-slate-300 bg-white p-5">
            <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
