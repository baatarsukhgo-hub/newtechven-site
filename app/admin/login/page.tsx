import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-900/5">
        <h1 className="text-2xl font-semibold text-slate-900">Админ нэвтрэх</h1>
        <p className="mt-2 text-sm text-slate-600">Нэвтрэх мэдээллээ оруулна уу.</p>

        <form method="post" action="/api/admin/login" className="mt-6 grid gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Нэвтрэх нэр</label>
            <input
              name="username"
              autoComplete="username"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Нууц үг</label>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
              required
            />
          </div>
          <button
            type="submit"
            className="mt-2 w-full rounded-md bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/80"
          >
            Нэвтрэх
          </button>
        </form>

        <div className="mt-5 text-xs text-slate-500">
          <p>Жич: demo хэрэглэгчид `ADMIN_BASIC_USERS` env дээр тохируулагдсан.</p>
          <p className="mt-1">
            <Link href="/" className="font-semibold text-blue-700 hover:text-blue-600">
              Нүүр рүү буцах
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

