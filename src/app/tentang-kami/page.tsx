import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import { getSiteSettings } from "@/lib/site-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mengenal lebih dekat HAKASA Group, partner tepercaya Anda dalam perlindungan Kekayaan Intelektual dan eskalasi E-Commerce di Indonesia.",
};

const PRINCIPLES = [
  {
    title: "Analisis Jujur Sejak Awal",
    description:
      "Kami memaparkan peluang, risiko penolakan, dan opsi kelas secara objektif sebelum Anda memutuskan pengajuan.",
    badge: "01",
  },
  {
    title: "Biaya Transparan Tanpa Kejutan",
    description:
      "Rincian jasa, PNBP resmi, dan opsi layanan tambahan disampaikan tertulis di awal tanpa biaya tersembunyi.",
    badge: "02",
  },
  {
    title: "Pendampingan Praktis & Responsif",
    description:
      "Pemberkasan dan konsultasi dilakukan 100% online sehingga Anda tetap fokus mengembangkan operasional bisnis.",
    badge: "03",
  },
];

export default async function TentangKamiPage() {
  const settings = await getSiteSettings();
  const consultUrl = buildWhatsAppUrl(
    `Halo tim ${settings.site_name}, saya ingin berkenalan dan berdiskusi mengenai layanan HKI / E-Commerce.`,
    settings.whatsapp,
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header whatsapp={settings.whatsapp} siteName={settings.site_name} />

      <main className="flex-1">
        {/* Hero Header */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <span className="mb-4 inline-flex items-center rounded-full border border-emerald-800/15 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
              Profil Perusahaan
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Membangun Kepastian Hukum &amp;{" "}
              <span className="text-emerald-800">Skala Bisnis Anda</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {settings.site_name} hadir sebagai partner strategis bagi
              pengusaha dan UMKM di Indonesia untuk melindungi identitas merek
              sekaligus mengoptimalkan pertumbuhan di ekosistem E-Commerce.
            </p>
          </div>
        </section>

        {/* Visual Kantor Editorial */}
        <section className="mx-auto -mt-8 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-emerald-950/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/about-office.jpg"
              alt="Ruang konsultasi HAKASA Group untuk layanan Kekayaan Intelektual dan E-Commerce"
              className="aspect-[16/9] max-h-[420px] w-full rounded-xl object-cover"
            />
          </div>
        </section>

        {/* Siapa Kami + Visi */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="lg:col-span-7">
              <span className="mb-3 inline-flex rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
                Siapa Kami?
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Partner Legalitas HKI &amp; Official Store yang Praktis
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-600">
                Berbasis di {settings.address}, {settings.site_name} berfokus
                membantu pemilik brand agar tidak kehilangan hak eksklusif atas
                nama usaha, logo, dan karya yang telah dibangun dengan kerja
                keras.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Produk yang kuat perlu diiringi fondasi hukum yang sah dan kanal
                penjualan yang kredibel. Karena itu kami menyatukan pendampingan
                Kekayaan Intelektual (DJKI) dengan layanan setup &amp; optimasi
                Shopee Mall, TikTok Shop Mall, dan Lazada LazMall dalam satu
                atap.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-emerald-950 p-8 text-white shadow-xl sm:p-9">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Visi &amp; Fokus Kami
                </p>
                <h3 className="mt-2 text-2xl font-extrabold leading-snug">
                  Menjadi konsultan HKI &amp; E-Commerce yang paling mudah
                  diakses UMKM Indonesia.
                </h3>
                <ul className="mt-6 space-y-3.5 text-sm text-emerald-100">
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-amber-400"
                    >
                      ✓
                    </span>
                    <span>Pendampingan pendaftaran Merek &amp; Hak Cipta</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-amber-400"
                    >
                      ✓
                    </span>
                    <span>Penanganan sanggahan, oposisi, hingga banding merek</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-amber-400"
                    >
                      ✓
                    </span>
                    <span>Akselerasi verifikasi Official Store marketplace</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Prinsip Kerja */}
        <section className="border-y border-slate-200/70 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <span className="mb-3 inline-flex rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
                Prinsip Kerja
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Nilai yang Kami Pegang di Setiap Permohonan
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-7"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-sm font-extrabold text-white">
                    {item.badge}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-emerald-950 p-10 text-center text-white shadow-xl sm:p-14">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Siap Melindungi Brand Anda Bersama Kami?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-emerald-100">
                Jangan tunggu sampai nama brand Anda digunakan pihak lain.
                Diskusikan kebutuhan Anda dengan tim {settings.site_name} hari
                ini.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row">
                <a
                  href={consultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-600 sm:text-base"
                >
                  Konsultasi via WhatsApp →
                </a>
                <Link
                  href="/layanan"
                  className="inline-flex items-center justify-center rounded-xl border border-emerald-700 bg-emerald-900/50 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 sm:text-base"
                >
                  Lihat Layanan Kami
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
