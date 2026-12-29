"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

type AdminUser = {
  email?: string | null;
  name?: string | null;
};

export default function AdminNavbar({ user }: { user?: AdminUser }) {
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4">
      <div className="text-xl font-bold tracking-tight">
        HAKASA<span className="text-emerald-600">Admin</span>
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/admin/leads"
          className="text-sm font-medium text-emerald-700 hover:text-emerald-900"
        >
          Leads
        </Link>
        <span className="text-sm font-medium text-slate-600">
          {user?.email}
        </span>
        <button
          onClick={() => void handleSignOut()}
          className="text-sm font-medium text-red-600 hover:text-red-800"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
