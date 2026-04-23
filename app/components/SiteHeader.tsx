"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useMemo, useState } from "react";

const navItems = [
  { href: "/", label: "Нүүр" },
  { href: "/services", label: "Үйлчилгээ" },
  { href: "/products", label: "Бүтээгдэхүүн" },
  { href: "/about", label: "Бидний тухай" },
  { href: "/contact", label: "Холбоо барих" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

function IconMenu(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

function IconClose(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuId = useId();

  const items = useMemo(() => navItems, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-300/15 bg-slate-950/75 text-slate-100 shadow-sm shadow-black/25 backdrop-blur supports-[backdrop-filter]:bg-slate-950/65">
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="flex items-center justify-between gap-3 py-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            <Image
              src="/logo.png"
              width={36}
              height={36}
              priority
              alt="Нью Тех Вен ХХК лого"
              className="h-9 w-9 shrink-0"
            />
            <span className="text-base font-semibold leading-none tracking-wide sm:text-lg">
              НЬЮ ТЕХ ВЕН ХХК
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <nav
              aria-label="Primary"
              className="hidden items-center gap-1.5 text-xs sm:flex sm:gap-2 sm:text-sm"
            >
              {items.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      "rounded-md border px-2.5 py-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80 " +
                      (active
                        ? "border-blue-300/70 bg-slate-800/70 text-blue-100"
                        : "border-transparent text-slate-200 hover:border-slate-400/40 hover:bg-slate-800/40 hover:text-slate-50")
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href="/order"
                className="ml-1 hidden rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/30 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80 lg:inline-flex"
              >
                Захиалга өгөх
              </Link>
            </nav>

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md border border-white/15 bg-white/5 p-2 text-slate-100 shadow-sm shadow-black/20 transition hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80 sm:hidden"
              aria-label={mobileOpen ? "Цэс хаах" : "Цэс нээх"}
              aria-expanded={mobileOpen}
              aria-controls={menuId}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <>
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-40 cursor-default bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div
            id={menuId}
            className="absolute left-0 right-0 top-full z-50 border-b border-slate-300/15 bg-slate-950/92 shadow-lg shadow-black/30 backdrop-blur supports-[backdrop-filter]:bg-slate-950/80 sm:hidden"
          >
            <div className="mx-auto w-full max-w-6xl px-4 py-3">
              <div className="grid gap-2">
                {items.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={
                        "flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80 " +
                        (active
                          ? "border-blue-300/70 bg-slate-800/70 text-blue-100"
                          : "border-white/10 bg-white/5 text-slate-100 hover:border-white/20 hover:bg-white/10")
                      }
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-slate-300/70">→</span>
                    </Link>
                  );
                })}
              </div>

              <Link
                href="/order"
                className="mt-3 inline-flex w-full items-center justify-center rounded-md bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-900/30 ring-1 ring-white/10 transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
                onClick={() => setMobileOpen(false)}
              >
                Захиалга өгөх
              </Link>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}

