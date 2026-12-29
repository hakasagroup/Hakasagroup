import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { getCloudflareEnv, getDb } from "@/db";
import { invoiceItems, invoices } from "@/db/schema";
import { getSession, hasRole } from "@/lib/auth";
import { formatRupiah, getSiteSettings } from "@/lib/site-data";
import PrintActions from "./PrintActions";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, { text: string; badge: string }> = {
  DRAFT: {
    text: "DRAFT",
    badge: "border-slate-300 bg-slate-100 text-slate-700",
  },
  UNPAID: {
    text: "BELUM LUNAS",
    badge: "border-amber-300 bg-amber-50 text-amber-800",
  },
  PAID: {
    text: "LUNAS",
    badge: "border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  CANCELLED: {
    text: "DIBATALKAN",
    badge: "border-red-300 bg-red-50 text-red-800",
  },
};

export default async function PrintInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const env = await getCloudflareEnv();
  const session = await getSession(env.AUTH_SECRET);
  if (!session) redirect("/login");
  if (!hasRole(session, ["SUPER_ADMIN", "ADMIN"])) redirect("/admin");

  const { id } = await params;
  const db = await getDb();
  const [[invoice], items, settings] = await Promise.all([
    db.select().from(invoices).where(eq(invoices.id, id)).limit(1),
    db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id)),
    getSiteSettings(),
  ]);

  if (!invoice) notFound();

  const statusMeta = STATUS_LABEL[invoice.status] ?? STATUS_LABEL.DRAFT;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 print:bg-white print:p-0">
      <PrintActions />

      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-lg sm:p-12 print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none">
        {/* Letterhead */}
        <header className="flex flex-col justify-between gap-6 border-b-2 border-emerald-800 pb-6 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-emerald-900">
              {settings.site_name}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              {settings.tagline}
            </p>
            <div className="mt-3 space-y-0.5 text-xs text-slate-500">
              <p>{settings.address}</p>
              <p>WhatsApp: {settings.whatsapp_display}</p>
              <p>Email: {settings.email}</p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-2xl font-black uppercase tracking-wider text-slate-800">
              INVOICE
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-emerald-800">
              {invoice.invoiceNumber}
            </p>
            <span
              className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-extrabold tracking-wider ${statusMeta.badge}`}
            >
              {statusMeta.text}
            </span>
          </div>
        </header>

        {/* Bill To & Dates */}
        <section className="my-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              Ditagihkan Kepada
            </p>
            <p className="text-base font-bold text-slate-900">
              {invoice.clientName}
            </p>
            {invoice.clientCompany && (
              <p className="text-sm font-medium text-slate-700">
                {invoice.clientCompany}
              </p>
            )}
            {invoice.clientAddress && (
              <p className="mt-1 text-sm text-slate-600">
                {invoice.clientAddress}
              </p>
            )}
            {(invoice.clientEmail || invoice.clientPhone) && (
              <p className="mt-1 text-xs text-slate-500">
                {[invoice.clientPhone, invoice.clientEmail]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>

          <div className="space-y-2 text-sm sm:text-right">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Tanggal Terbit
              </span>
              <p className="font-semibold text-slate-800">
                {invoice.issueDate}
              </p>
            </div>
            {invoice.dueDate && (
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Jatuh Tempo
                </span>
                <p className="font-semibold text-slate-800">
                  {invoice.dueDate}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Items Table */}
        <section className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-300 bg-emerald-900 text-xs font-bold uppercase text-white">
                <th className="px-4 py-3">Deskripsi Layanan</th>
                <th className="px-3 py-3 text-center">Qty</th>
                <th className="px-4 py-3 text-right">Harga Satuan</th>
                <th className="px-4 py-3 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3.5 font-medium text-slate-800">
                    {item.description}
                  </td>
                  <td className="px-3 py-3.5 text-center text-slate-700">
                    {item.qty}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-700">
                    {formatRupiah(item.unitPrice)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                    {formatRupiah(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Totals */}
        <section className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatRupiah(invoice.subtotal)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Diskon</span>
                <span>- {formatRupiah(invoice.discount)}</span>
              </div>
            )}
            {invoice.taxRate > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Pajak / PPN ({invoice.taxRate}%)</span>
                <span>{formatRupiah(invoice.taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t-2 border-emerald-800 pt-3 text-lg font-black text-emerald-900">
              <span>TOTAL</span>
              <span>{formatRupiah(invoice.total)}</span>
            </div>
          </div>
        </section>

        {/* Notes & Footer */}
        {invoice.notes && (
          <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
              Catatan &amp; Informasi Pembayaran
            </p>
            <p className="whitespace-pre-line text-sm text-slate-700">
              {invoice.notes}
            </p>
          </section>
        )}

        <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          Terima kasih telah mempercayakan kebutuhan legalitas &amp; bisnis Anda
          kepada {settings.site_name}.
        </footer>
      </article>
    </div>
  );
}
