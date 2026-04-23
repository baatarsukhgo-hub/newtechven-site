import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import { SiteHeader } from "./components/SiteHeader";

export const metadata: Metadata = {
  title: "Нью Тех Вен ХХК",
  description: "Салхивч хоолойн үйлдвэрлэл, угсралтын үйлчилгээ",
};

const navItems = [
  { href: "/", label: "Нүүр" },
  { href: "/services", label: "Үйлчилгээ" },
  { href: "/products", label: "Бүтээгдэхүүн" },
  { href: "/about", label: "Бидний тухай" },
  { href: "/contact", label: "Холбоо барих" },
];

function SocialIcon(props: {
  label: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={props.href}
      aria-label={props.label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-100 shadow-sm shadow-black/20 transition hover:-translate-y-0.5 hover:border-blue-300/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
    >
      {props.children}
    </a>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn">
      <body suppressHydrationWarning className="min-h-screen bg-slate-100 font-sans antialiased text-slate-800">
        <div className="min-h-screen">
          <SiteHeader />

          <main className="mx-auto w-full max-w-6xl px-4 py-10">{children}</main>

          <footer className="border-t border-slate-300/15 bg-slate-950 text-slate-200">
            <div className="mx-auto w-full max-w-6xl px-4 py-10">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-sm font-semibold text-slate-100">Үндсэн цэс</p>
                  <span className="mt-2 block h-[3px] w-10 rounded-full bg-amber-400/70" />
                  <nav aria-label="Footer navigation" className="mt-4 grid gap-2 text-sm">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="text-slate-300 transition hover:text-blue-200"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-100">Сошиал линк</p>
                  <span className="mt-2 block h-[3px] w-10 rounded-full bg-amber-400/70" />
                  <div className="mt-4 flex flex-wrap gap-3">
                    <SocialIcon label="Facebook" href="#">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.4V11H7.5v3H10v8h3.5z" />
                      </svg>
                    </SocialIcon>
                    <SocialIcon label="YouTube" href="#">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <path d="M21.6 7.2a3 3 0 0 0-2.1-2.1C17.7 4.6 12 4.6 12 4.6s-5.7 0-7.5.5A3 3 0 0 0 2.4 7.2 31 31 0 0 0 2 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.8.5 7.5.5 7.5.5s5.7 0 7.5-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.4-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
                      </svg>
                    </SocialIcon>
                    <SocialIcon label="Instagram" href="#">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm10 2H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm-5 4.2a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6zM18 6.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                      </svg>
                    </SocialIcon>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-100">Холбоо барих</p>
                  <span className="mt-2 block h-[3px] w-10 rounded-full bg-amber-400/70" />
                  <div className="mt-4 grid gap-2 text-sm text-slate-300">
                    <p>Хаяг: Монгол улс, Улаанбаатар хот, Хан-Уул дүүрэг, 2-р хороо, Чингисийн өргөн чөлөө, 85Б байр</p>
                    <p>
                      Имэйл:{" "}
                      <a
                        className="text-slate-200 transition hover:text-blue-200"
                        href="mailto:Sales@newtechven.com"
                      >
                        Sales@newtechven.com
                      </a>
                    </p>
                    <p>
                      Утас:{" "}
                      <a
                        className="text-slate-200 transition hover:text-blue-200"
                        href="tel:99194123"
                      >
                        9919-4123
                      </a>
                      {", "}
                      <a
                        className="text-slate-200 transition hover:text-blue-200"
                        href="tel:99278374"
                      >
                        9927-8374
                      </a>
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3">
                    <Image
                      src="/logo.png"
                      width={44}
                      height={44}
                      alt="Нью Тех Вен ХХК лого"
                      className="h-11 w-11 shrink-0"
                    />
                    <p className="text-sm font-semibold text-slate-100">Нью Тех Вен ХХК</p>
                  </div>
                  <p className="mt-4 text-sm text-slate-300">
                    Агааржуулалт, салхивч хоолойн үйлдвэрлэл, угсралтын иж бүрэн үйлчилгээ.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-blue-200">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-300/90" />
                    Industrial Solutions
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-300/15">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                <p>© 2026 Нью Тех Вен ХХК. Бүх эрх хуулиар хамгаалагдсан.</p>
                <p className="text-slate-500">Made with love</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
