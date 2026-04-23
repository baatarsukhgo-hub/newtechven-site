import { getAdminPrincipalFromHeaders } from "@/lib/rbac";
import { AdminSidebarNav } from "./_components/AdminSidebarNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout(props: { children: React.ReactNode }) {
  const principal = await getAdminPrincipalFromHeaders();

  if (!principal) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-10">
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          Нэвтрэх эрхгүй. Та `/admin/login`-оор нэвтэрнэ үү.
        </p>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm shadow-slate-900/5 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:overflow-auto">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">Админ</p>
                <p className="mt-1 text-xs text-slate-600">
                  {principal.username} · <span className="font-semibold text-slate-900">{principal.role}</span>
                </p>
              </div>
              <form method="post" action="/api/admin/logout">
                <button
                  type="submit"
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm shadow-slate-900/5 hover:bg-slate-50"
                >
                  Гарах
                </button>
              </form>
            </div>

            <div className="mt-4">
              <AdminSidebarNav role={principal.role} />
            </div>
          </aside>

          <main className="min-w-0">{props.children}</main>
        </div>
      </div>
    </div>
  );
}

