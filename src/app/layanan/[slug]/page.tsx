import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import {
  getPublishedServices,
  getServiceBySlugFromDb,
  getSiteSettings,
} from "@/lib/site-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlugFromDb(slug);

  if (!service) {
    return { title: "Layanan Tidak Ditemukan" };
  }

  return {
    title: service.title,
    description: service.shortDesc,
    openGraph: {
      title: `${service.title} | HAKASA Group`,
      description: service.shortDesc,
      url: `https://hakasagroup.com/layanan/${service.slug}`,
      siteName: "HAKASA Group",
      locale: "id_ID",
      type: "article",
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ServiceDetailSkeleton />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}

function ServiceDetailSkeleton() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-8 h-10 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-4 w-full animate-pulse rounded bg-slate-200" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, allServices, settings] = await Promise.all([
    getServiceBySlugFromDb(slug),
    getPublishedServices(),
    getSiteSettings(),
  ]);

  if (!service) {
    notFound();
  }

  const whatsappUrl = buildWhatsAppUrl(
    `Halo tim HAKASA, saya siap memproses layanan ${service.title}.`,
    settings.whatsapp,
  );
  const relatedServices = allServices
    .filter((item) => item.slug !== service.slug)
    .slice(0, 3);

  const ctaLabel = `Konsultasi ${service.title} via WhatsApp`;

  return (
    <div className="flex min-h-screen flex-col">
      <Header whatsapp={settings.whatsapp} siteName={settings.site_name} />

      <main className="flex-1 bg-slate-50">
        <article className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate-500">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="transition-colors hover:text-emerald-800">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/layanan"
                  className="transition-colors hover:text-emerald-800"
                >
                  Layanan
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-slate-700" aria-current="page">
                {service.title}
              </li>
            </ol>
          </nav>

          <h1 className="mb-4 text-3xl font-bold tracking-tight text-emerald-900 sm:text-4xl md:text-5xl">
            {service.title}
          </h1>

          <p className="mb-6 text-base leading-relaxed text-slate-600 sm:text-lg">
            {service.shortDesc}
          </p>

          {service.priceLabel && (
            <div className="mb-10 inline-flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Estimasi Biaya
              </span>
              <span className="text-xl font-extrabold text-emerald-900">
                {service.priceLabel}
              </span>
            </div>
          )}

          {service.contentHtml ? (
            <div
              className="w-full"
              dangerouslySetInnerHTML={{ __html: service.contentHtml }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="mb-4 text-lg font-bold text-slate-900 sm:text-xl">
                  Syarat Kelengkapan Dokumen
                </h2>
                <ul className="space-y-3">
                  {service.requirements.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-600 sm:text-base"
                    >
                      <span className="mt-0.5 text-emerald-700" aria-hidden="true">
                        ✓
                      </span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="mb-4 text-lg font-bold text-slate-900 sm:text-xl">
                  Alur Kerja Kami
                </h2>
                <ol className="space-y-4">
                  {service.process.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-600 sm:text-base"
                    >
                      <span
                        className="mt-0.5 inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white"
                        aria-hidden="true"
                      >
                        {idx + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}

          {(service.category === "merek" || service.category === "cipta") && (
            <section className="mt-10">
              <h2 className="mb-4 text-xl font-bold text-slate-900 sm:text-2xl">
                Ringkasan Berkas Pemohon
              </h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="mb-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Pemohon Perorangan
                  </span>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                      <span>Scan / foto KTP pemohon yang masih berlaku</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                      <span>
                        {service.category === "merek"
                          ? "Etiket / logo merek beresolusi jelas"
                          : "Sampel digital karya cipta & uraian singkat"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                      <span>Tanda tangan digital pemohon &amp; kontak aktif</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="mb-3 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
                    Pemohon Badan Usaha (PT / CV)
                  </span>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                      <span>Akta pendirian &amp; SK Kemenkumham + NIB perusahaan</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                      <span>KTP &amp; tanda tangan Direktur / penanggung jawab</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                      <span>
                        {service.category === "merek"
                          ? "Logo merek & daftar barang/jasa yang dilindungi"
                          : "Bukti publikasi / surat pengalihan hak (jika berbeda dari pencipta)"}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          )}

          <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-950">
            <p className="font-bold">Catatan Transparansi &amp; Hukum</p>
            <p className="mt-1 leading-relaxed text-emerald-900/90">
              Estimasi biaya dan cakupan layanan dijelaskan secara tertulis
              sebelum proses dimulai. Keputusan akhir persetujuan permohonan
              merupakan kewenangan penuh instansi terkait (DJKI / platform
              marketplace).
            </p>
          </div>

          <div className="mt-10">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ctaLabel}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-amber-500 px-6 py-5 text-base font-bold text-white shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-600 hover:shadow-xl hover:shadow-amber-500/30 sm:text-lg"
            >
              <span>💬 {ctaLabel}</span>
            </a>
            <p className="mt-3 text-center text-xs text-slate-500 sm:text-sm">
              Balasan cepat pada jam kerja · Konsultasi awal gratis · Tanpa
              komitmen.
            </p>
          </div>

          <section className="mt-16 border-t border-slate-200 pt-10">
            <h2 className="mb-6 text-center text-xl font-bold text-slate-800 sm:text-2xl">
              Jelajahi Layanan Kami Lainnya
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {relatedServices.map((relatedService) => (
                <Link
                  key={relatedService.slug}
                  href={`/layanan/${relatedService.slug}`}
                  className="group flex min-h-32 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center transition hover:shadow-md"
                >
                  <span className="mb-2 text-2xl" aria-hidden="true">
                    {relatedService.category === "ecommerce" ? "🛒" : "©️"}
                  </span>
                  <h3 className="font-bold text-slate-700 transition group-hover:text-emerald-700">
                    {relatedService.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>

          <div className="mt-10 text-center">
            <Link
              href="/layanan"
              className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800 transition-colors hover:text-emerald-900"
            >
              ← Lihat semua layanan
            </Link>
          </div>
        </article>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
