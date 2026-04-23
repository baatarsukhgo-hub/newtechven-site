"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef } from "react";

export type StripImage = {
  src: string;
  label: string;
  href?: string;
};

export function ImageStripCarousel(props: {
  images: StripImage[];
  className?: string;
  itemClassName?: string;
  imageWrapClassName?: string;
  imageClassName?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const images = useMemo(() => props.images, [props.images]);

  function scrollBy(direction: "prev" | "next") {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.max(280, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: direction === "next" ? amount : -amount, behavior: "smooth" });
  }

  if (images.length === 0) return null;

  return (
    <div className={props.className}>
      <div className="relative">
        <div
          ref={scrollerRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {images.map((img) => {
            const card = (
              <div
                className={
                  "shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5 " +
                  (props.itemClassName ?? "w-[260px] sm:w-[320px] lg:w-[360px]")
                }
              >
                <div className={props.imageWrapClassName ?? "relative h-40 bg-white sm:h-48"}>
                  <Image
                    src={img.src}
                    alt={img.label}
                    fill
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 320px, 360px"
                    className={props.imageClassName ?? "object-contain p-5"}
                  />
                </div>
                <div className="border-t border-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-900">
                  {img.label}
                </div>
              </div>
            );

            return img.href ? (
              <Link
                key={img.src}
                href={img.href}
                className="outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
              >
                {card}
              </Link>
            ) : (
              <div key={img.src}>{card}</div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-white/90 to-transparent md:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l from-white/90 to-transparent md:block" />

        <div className="absolute right-2 top-2 hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollBy("prev")}
            className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm shadow-slate-900/10 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            aria-label="Өмнөх"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollBy("next")}
            className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm shadow-slate-900/10 transition hover:-translate-y-0.5 hover:border-blue-300/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
            aria-label="Дараах"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}

