"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

export type CarouselImage = {
  src: string;
  alt: string;
};

export function ImageCarousel(props: {
  images: CarouselImage[];
  intervalMs?: number;
  showControls?: boolean;
  variant?: "fade" | "slide";
  className?: string;
  imageClassName?: string;
  slideClassName?: string;
  slideInnerClassName?: string;
}) {
  const intervalMs = props.intervalMs ?? 6000;
  const showControls = props.showControls ?? true;
  const variant = props.variant ?? "fade";

  const count = props.images.length;
  const [index, setIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(count > 1 ? 1 : 0);
  const [slideTransitionEnabled, setSlideTransitionEnabled] = useState(true);

  const extendedImages = useMemo(() => {
    if (count <= 1) return props.images;
    const last = props.images[count - 1];
    const first = props.images[0];
    return [last, ...props.images, first];
  }, [count, props.images]);

  const logicalIndex = variant === "slide" && count > 1 ? (slideIndex - 1 + count) % count : index;
  const active = useMemo(
    () => props.images[logicalIndex] ?? props.images[0],
    [logicalIndex, props.images],
  );

  useEffect(() => {
    if (count <= 1) return;
    const id = window.setInterval(() => {
      if (variant === "slide") setSlideIndex((p) => p + 1);
      else setIndex((p) => (p + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [count, intervalMs, variant]);

  useEffect(() => {
    if (count === 0) {
      setIndex(0);
      setSlideIndex(0);
      return;
    }

    if (variant === "slide") {
      if (count <= 1) {
        setSlideIndex(0);
        setSlideTransitionEnabled(true);
      } else {
        if (slideIndex === 0) setSlideIndex(1);
        if (slideIndex > count + 1) setSlideIndex(count + 1);
      }
      return;
    }

    if (index >= count) setIndex(0);
  }, [count, index, slideIndex, variant]);

  useEffect(() => {
    if (!slideTransitionEnabled) {
      const id = window.requestAnimationFrame(() => setSlideTransitionEnabled(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [slideTransitionEnabled]);

  if (count === 0 || !active) return null;

  return (
    <div className={props.className}>
      {variant === "slide" ? (
        <div className="relative h-full w-full overflow-hidden">
          <div
            className={
              "flex h-full w-full ease-out " +
              (slideTransitionEnabled ? "transition-transform duration-700" : "")
            }
            style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            onTransitionEnd={() => {
              if (count <= 1) return;
              if (slideIndex === count + 1) {
                setSlideTransitionEnabled(false);
                setSlideIndex(1);
              } else if (slideIndex === 0) {
                setSlideTransitionEnabled(false);
                setSlideIndex(count);
              }
            }}
          >
            {extendedImages.map((img, i) => (
              <div
                key={`${img.src}-${i}`}
                className={"h-full w-full shrink-0 " + (props.slideClassName ?? "")}
              >
                <div className={"relative h-full w-full " + (props.slideInnerClassName ?? "")}>
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="100vw"
                    className={props.imageClassName ?? "object-cover"}
                    priority={i === 0}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative h-full w-full overflow-hidden">
          {props.images.map((img, i) => {
            const visible = i === index;
            return (
              <div
                key={img.src}
                className={
                  "absolute inset-0 transition-opacity duration-700 " +
                  (visible ? "opacity-100" : "opacity-0")
                }
                aria-hidden={!visible}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="100vw"
                  className={props.imageClassName ?? "object-cover"}
                  priority={i === 0}
                />
              </div>
            );
          })}
        </div>
      )}

      {showControls && count > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-2">
          {props.images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => {
                if (variant === "slide") {
                  setSlideTransitionEnabled(true);
                  setSlideIndex(i + 1);
                } else {
                  setIndex(i);
                }
              }}
              className={
                "h-2.5 w-2.5 rounded-full border transition " +
                (i === logicalIndex
                  ? "border-blue-300/80 bg-blue-300/80"
                  : "border-slate-300 bg-slate-100 hover:bg-slate-200")
              }
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
