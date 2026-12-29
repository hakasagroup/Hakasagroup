import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import { getPublishedServices, getSiteSettings } from "@/lib/site-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Layanan Kami",
  description:
    "Solusi lengkap pendaftaran Merek, Hak Cipta, dan setup E-Commerce (Shopee Mall & TikTok Shop) untuk skala bisnis Anda.",
};

const CATEGORY_META: Record<string, { label: string; icon: string }> = {
  merek: { label: "HKI Merek", icon: "®️" },
  cipta: { label: "HKI Hak Cipta", icon: "©️" },
  ecommerce: { label: "E-Commerce", icon: "🛒" },
};

export default async function LayananPage() {
  const [services, settings] = await Promise.all([
    getPublishedServices(),
    getSiteSettings(),
  ]);

  const consultUrl = buildWhatsAppUrl(
    "Halo HAKASA, saya ingin konsultasi layanan.",
    settings.whatsapp,
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Header whatsapp={settings.whatsapp} siteName={settings.site_name} />
      <main className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-16 text-center">
            <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-800 md:text-5xl">
              Solusi <span className="text-emerald-600">Terpadu</span> Bisnis
              Anda
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-slate-600">
              Dari perlindungan kekayaan intelektual hingga penetrasi pasar
              E-Commerce, {settings.site_name} hadir sebagai partner strategis
              Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const meta = CATEGORY_META[service.category] || {
                label: service.category,
                icon: "💼",
              };
              return (
                <Link
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  href={`/layanan/${service.slug}`}
                  key={service.id}
                >
                  <div className="absolute right-0 top-0 -z-0 h-28 w-28 rounded-bl-full bg-emerald-50 transition-transform group-hover:scale-110" />
                  <div className="relative z-10 flex h-full flex-col">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span className="text-3xl" aria-hidden="true">
                        {meta.icon}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                        {meta.label}
                      </span>
                    </div>
                    <h2 className="mb-2 text-xl font-bold text-slate-800 transition-colors group-hover:text-emerald-700">
                      {service.title}
                    </h2>
                    <p className="mb-5 text-sm leading-relaxed text-slate-600">
                      {service.shortDesc}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                        {service.priceLabel || "Hubungi Kami"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 transition-all group-hover:gap-2">
                        Detail <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="relative mt-20 overflow-hidden rounded-3xl bg-slate-900 p-10 text-center text-white shadow-2xl md:p-16">
            <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="relative z-10">
              <h3 className="mb-4 text-3xl font-bold">
                Butuh Konsultasi Khusus?
              </h3>
              <p className="mx-auto mb-8 max-w-xl text-lg text-slate-300">
                Tim ahli kami siap mendiskusikan kebutuhan legalitas dan
                strategi E-Commerce yang paling tepat untuk perusahaan Anda.
              </p>
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full bg-orange-500 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:bg-orange-600"
              >
                💬 Hubungi Konsultan Kami
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
