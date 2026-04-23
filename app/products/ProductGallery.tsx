"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

export type ProductCard = {
  title: string;
  imageSrc: string;
  imageAlt: string;
};

export function ProductGallery(props: { cards: ProductCard[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const active = useMemo(() => {
    if (openIndex === null) return null;
    return props.cards[openIndex] ?? null;
  }, [openIndex, props.cards]);

  useEffect(() => {
    if (openIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") setOpenIndex((p) => (p === null ? null : (p + 1) % props.cards.length));
      if (e.key === "ArrowLeft") setOpenIndex((p) => (p === null ? null : (p - 1 + props.cards.length) % props.cards.length));
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [openIndex, props.cards.length]);

  return (
    <>
      <div className="mt-10 grid gap-10 sm:grid-cols-2 md:grid-cols-3">
        {props.cards.map((card, idx) => (
          <button
            key={card.title}
            type="button"
            onClick={() => setOpenIndex(idx)}
            className="group grid gap-3 text-left"
          >
            <div className="relative aspect-video overflow-hidden rounded-md border border-slate-200 bg-slate-100 shadow-sm shadow-slate-900/5">
              <Image
                src={card.imageSrc}
                alt={card.imageAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <h2 className="text-center text-base font-medium text-slate-800">{card.title}</h2>
          </button>
        ))}
      </div>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Бүтээгдэхүүний зураг томруулах"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpenIndex(null);
          }}
        >
          <div className="relative w-full max-w-5xl">
            <div className="relative overflow-hidden rounded-xl bg-black">
              <div className="relative aspect-video w-full">
                <Image
                  src={active.imageSrc}
                  alt={active.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-contain"
                  priority
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/70 px-4 py-3 text-sm text-white">
                <p className="font-semibold">{active.title}</p>
                <p className="text-xs text-white/70">ESC хаах · ← → солих</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpenIndex(null)}
              className="absolute -right-2 -top-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white shadow-sm shadow-black/30 transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              aria-label="Хаах"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                <path
                  fill="currentColor"
                  d="M18.3 5.7a1 1 0 0 1 0 1.4L13.4 12l4.9 4.9a1 1 0 1 1-1.4 1.4L12 13.4l-4.9 4.9a1 1 0 1 1-1.4-1.4l4.9-4.9-4.9-4.9a1 1 0 0 1 1.4-1.4l4.9 4.9 4.9-4.9a1 1 0 0 1 1.4 0Z"
                />
              </svg>
            </button>

            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center">
              <button
                type="button"
                onClick={() => setOpenIndex((p) => (p === null ? null : (p - 1 + props.cards.length) % props.cards.length))}
                className="pointer-events-auto ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-label="Өмнөх зураг"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                  <path fill="currentColor" d="M15.5 5.5a1 1 0 0 1 0 1.4L10.4 12l5.1 5.1a1 1 0 1 1-1.4 1.4l-5.8-5.8a1 1 0 0 1 0-1.4l5.8-5.8a1 1 0 0 1 1.4 0Z" />
                </svg>
              </button>
            </div>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center">
              <button
                type="button"
                onClick={() => setOpenIndex((p) => (p === null ? null : (p + 1) % props.cards.length))}
                className="pointer-events-auto mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-label="Дараагийн зураг"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                  <path fill="currentColor" d="M8.5 18.5a1 1 0 0 1 0-1.4l5.1-5.1-5.1-5.1a1 1 0 1 1 1.4-1.4l5.8 5.8a1 1 0 0 1 0 1.4l-5.8 5.8a1 1 0 0 1-1.4 0Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
