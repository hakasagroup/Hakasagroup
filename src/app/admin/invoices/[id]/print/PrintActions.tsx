"use client";

import Link from "next/link";

export default function PrintActions() {
  return (
    <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between gap-4 print:hidden">
      <Link
        href="/admin/invoices"
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        ← Kembali ke Daftar Invoice
      </Link>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
      >
        🖨️ Cetak / Simpan PDF
      </button>
    </div>
  );
}
