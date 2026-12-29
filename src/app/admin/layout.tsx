import { desc } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCloudflareEnv, getDb } from "@/db";
import { leads } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";
import NotificationBell from "./components/NotificationBell";
import LogoutButton from "./LogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) redirect("/login");

  const isAdmin = hasRole(session, ["SUPER_ADMIN", "ADMIN"]);
  const isSuperAdmin = hasRole(session, ["SUPER_ADMIN"]);

  let notificationLeads: { id: string; name: string; createdAt: string }[] = [];
  if (isAdmin) {
    const db = await getDb();
    const recentLeads = await db
      .select({
        id: leads.id,
        name: leads.name,
        createdAt: leads.createdAt,
      })
      .from(leads)
      .orderBy(desc(leads.createdAt))
      .limit(3);

    notificationLeads = recentLeads.map((lead) => ({
      ...lead,
      createdAt: lead.createdAt.toISOString(),
    }));
  }

  const initials = (session.name || session.email || "AD")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans print:block print:bg-white">
      <aside className="z-20 hidden w-64 flex-shrink-0 flex-col bg-slate-900 text-slate-300 shadow-xl md:flex print:hidden">
        <div className="flex h-16 items-center border-b border-slate-800 bg-slate-950 px-6">
          <span className="text-xl font-bold tracking-wider text-white">
            HAKASA<span className="text-emerald-500">.</span>
          </span>
        </div>

        <nav className="custom-scrollbar flex-1 space-y-1 overflow-y-auto px-4 py-8">
          <div className="mb-4 px-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Menu Utama
          </div>

          <Link
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
            href="/admin"
          >
            <span className="text-lg" aria-hidden="true">🏠</span>
            Dashboard
          </Link>
          <Link
            className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
            href="/admin/articles"
          >
            <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">📝</span>
            Artikel
          </Link>
          <Link
            className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
            href="/admin/categories"
          >
            <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">🏷️</span>
            Kategori
          </Link>

          {isAdmin && (
            <>
              <Link
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
                href="/admin/layanan"
              >
                <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">💼</span>
                Layanan &amp; Harga
              </Link>
              <Link
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
                href="/admin/leads"
              >
                <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">👥</span>
                Data Leads
              </Link>
              <Link
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
                href="/admin/invoices"
              >
                <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">🧾</span>
                Invoice
              </Link>
            </>
          )}

          <div className="mb-4 mt-8 block px-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Sistem &amp; Akun
          </div>

          {isSuperAdmin && (
            <Link
              className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
              href="/admin/users"
            >
              <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">🛡️</span>
              Manajemen Tim
            </Link>
          )}
          {isAdmin && (
            <Link
              className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
              href="/admin/pengaturan"
            >
              <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">⚙️</span>
              Pengaturan
            </Link>
          )}
          <Link
            className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-800 hover:text-white"
            href="/admin/akun"
          >
            <span className="text-lg opacity-70 transition-all group-hover:opacity-100" aria-hidden="true">🔐</span>
            Akun &amp; Password
          </Link>
        </nav>

        <div className="border-t border-slate-800 bg-slate-950 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white shadow-md">
              {initials}
            </div>
            <div className="overflow-hidden text-sm">
              <p className="truncate font-medium text-white">
                {session.name || session.email}
              </p>
              <p className="truncate text-xs text-slate-400">{session.role}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden print:overflow-visible">
        <header className="sticky top-0 z-10 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md print:hidden">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-slate-500">
              Panel Admin HAKASA
            </span>
          </div>

          <div className="flex items-center gap-5">
            {isAdmin && <NotificationBell recentLeads={notificationLeads} />}
            <Link
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
              href="/"
              target="_blank"
            >
              Lihat Web ↗
            </Link>
          </div>
        </header>

        <div className="relative flex-1 overflow-auto bg-slate-50 pb-10 print:overflow-visible print:bg-white print:pb-0">
          {children}
        </div>
      </main>
    </div>
  );
}
