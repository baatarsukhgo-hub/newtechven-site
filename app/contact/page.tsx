"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const MAP_OPEN_URL = "https://maps.app.goo.gl/o4bAp7zt8hQuAh5m8";

const MAP_EMBED_SRC =
  "https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d2675.2994061008194!2d106.877746!3d47.89189!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNDfCsDUzJzMwLjgiTiAxMDbCsDUyJzM5LjkiRQ!5e0!3m2!1sen!2smn!4v1773637759645!5m2!1sen!2smn";

const PHONE_PRIMARY = "99194123";
const PHONE_DISPLAY = "9919-4123 / 9927-8374";
const EMAIL_DISPLAY = "Sales@newtechven.com";
const LOCATION_SHORT = "Хан-Уул дүүрэг, 2-р хороо";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
            Холбоо барих
          </h1>
          <p className="mt-2 max-w-3xl justify-text text-slate-700 leading-relaxed">
            Доорх формыг бөглөн илгээснээр манай баг таны хэрэгцээ, төслийн онцлогт тохирсон мэдээлэл, зөвлөгөө болон шийдлийг бэлтгэн, тантай эргэн холбогдох болно.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`tel:${PHONE_PRIMARY}`}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              {PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:${EMAIL_DISPLAY}`}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              {EMAIL_DISPLAY}
            </a>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm shadow-slate-900/5">
              {LOCATION_SHORT}
            </span>
          </div>
        </div>
</div>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <h2 className="text-lg font-semibold text-slate-900">Хүсэлт илгээх</h2>

          <form onSubmit={handleSubmit} className="mt-5 flex h-full flex-col">
            <div className="grid gap-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Нэр
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Утас
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    required
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Имэйл
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Мессеж
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  required
                  className="w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-blue-500 focus:ring"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              {submitted ? (
                <p className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800">
                  Амжилттай илгээлээ
                </p>
              ) : null}
              <button
                type="submit"
                className="rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
              >
                Илгээх
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Байршил</h2>
              <p className="mt-1 text-sm text-slate-600">
                Манай байршлыг газрын зураг дээрээс харна уу.
              </p>
            </div>
            <Link
              href={MAP_OPEN_URL}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:bg-white hover:shadow-md hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            >
              Google Maps дээр нээх
            </Link>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm shadow-slate-900/5">
            <iframe
              title="Нью Тех Вен ХХК байршил"
              src={MAP_EMBED_SRC}
              className="h-[320px] w-full md:h-[480px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
