"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { can, type Permission, type Role } from "@/lib/rbacCore";

type NavItem = {
  href: string;
  label: string;
  permission: Permission;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Хяналтын самбар", permission: "orders.read" },
  { href: "/admin/orders", label: "Захиалга", permission: "orders.read" },
  { href: "/admin/quotes", label: "Үнийн санал", permission: "orders.read" },
  { href: "/admin/invoices", label: "Нэхэмжлэл", permission: "orders.read" },
  { href: "/admin/dispatch", label: "Зарлага", permission: "orders.read" },
  { href: "/admin/customers", label: "Харилцагч", permission: "orders.read" },
  { href: "/admin/products", label: "Бүтээгдэхүүн", permission: "products.manage" },
  { href: "/admin/prices", label: "Үнэ", permission: "prices.manage" },
  { href: "/admin/settings", label: "Тохиргоо", permission: "settings.manage" },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}

export function AdminSidebarNav(props: { role: Role }) {
  const pathname = usePathname() || "";
  const items = NAV_ITEMS.filter((item) => can(props.role, item.permission));

  return (
    <nav className="grid gap-1">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              "flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition " +
              (active
                ? "bg-blue-600 text-white shadow-sm shadow-blue-900/15"
                : "text-slate-900 hover:bg-slate-100")
            }
          >
            <span>{item.label}</span>
            {active ? <span className="text-xs font-semibold text-white/80">•</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}

