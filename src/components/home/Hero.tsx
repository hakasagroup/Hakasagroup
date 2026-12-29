import Link from "next/link";
import {
  buildWhatsAppUrl,
  DEFAULT_CONSULTATION_MESSAGE,
} from "@/lib/whatsapp";

const TRUST_CHECKS = [
  "100% Online & Praktis",
  "Biaya Transparan",
  "Monitoring DJKI Berkala",
];

export default function Hero({ whatsapp }: { whatsapp?: string }) {
  const consultUrl = buildWhatsAppUrl(DEFAULT_CONSULTATION_MESSAGE, whatsapp);

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/80 to-slate-50"
    >
      {/* Subtle ambient background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-amber-100/40 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Kiri: Copywriting & CTA */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-800/15 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-600"
              />
              Konsultan HKI &amp; E-Commerce · Indonesia
            </span>

            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-4xl md:text-5xl lg:text-[3.25rem]">
              Lindungi Merek &amp; Skala Bisnis{" "}
              <span className="text-emerald-800">E-Commerce Anda</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
              Pendampingan resmi pendaftaran Merek DJKI, Hak Cipta, hingga setup
              Official Store di Shopee Mall, TikTok Shop, dan Lazada LazMall —
              cepat, terpantau, dan transparan.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start">
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition-all hover:bg-amber-600 hover:shadow-xl hover:shadow-amber-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 sm:w-auto"
              >
                <span>Konsultasi Gratis</span>
                <span aria-hidden="true">→</span>
              </a>
              <Link
                href="#layanan"
                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-base font-semibold text-slate-800 shadow-sm transition-colors hover:border-emerald-700 hover:text-emerald-800 sm:w-auto"
              >
                Lihat Daftar Layanan
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm font-medium text-slate-700 lg:justify-start">
              {TRUST_CHECKS.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
                  >
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom Kanan: Visual Editorial + Glassmorphism Status Cards */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xl shadow-emerald-950/10">
              <div className="relative overflow-hidden rounded-xl bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-hakasa.jpg"
                  alt="Layanan Konsultasi HKI dan E-Commerce HAKASA Group"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/25 via-transparent to-transparent"
                />

                {/* Top-left glassmorphism card */}
                <div className="absolute left-3 top-3 flex max-w-[85%] items-center gap-2.5 rounded-xl border border-white/70 bg-white/90 px-3.5 py-2.5 shadow-lg backdrop-blur-md sm:left-4 sm:top-4 sm:px-4 sm:py-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-sm"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zm3.707 6.763a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                      Merek Terdaftar · DJKI
                    </p>
                    <p className="truncate text-[11px] font-medium text-emerald-700 sm:text-xs">
                      Perlindungan Resmi 10 Tahun
                    </p>
                  </div>
                </div>

                {/* Bottom-right glassmorphism card */}
                <div className="absolute bottom-3 right-3 flex max-w-[88%] items-center gap-2.5 rounded-xl border border-white/70 bg-white/90 px-3.5 py-2.5 shadow-lg backdrop-blur-md sm:bottom-4 sm:right-4 sm:px-4 sm:py-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white shadow-sm"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                      Official Store Ready
                    </p>
                    <p className="truncate text-[11px] font-medium text-slate-600 sm:text-xs">
                      Shopee Mall · TikTok Shop · LazMall
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
