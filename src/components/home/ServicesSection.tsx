"use client";

import Link from "next/link";
import { useState } from "react";
import FAQSection, { FAQ_CATEGORY_MAP } from "@/components/home/FAQSection";
import { SERVICES } from "@/data/services";
import type { PublicService } from "@/lib/site-data";

type Tab = "merek" | "cipta" | "ecommerce";

const TABS: { id: Tab; label: string }[] = [
  { id: "merek", label: "HKI Merek" },
  { id: "cipta", label: "HKI Hak Cipta" },
  { id: "ecommerce", label: "E-Commerce" },
];

const POPULAR_SLUGS = new Set(["daftar-merek", "setup-shopee-mall"]);

const FALLBACK_SERVICES: PublicService[] = SERVICES.map((svc, idx) => ({
  id: `svc-${svc.slug}`,
  slug: svc.slug,
  title: svc.title,
  category: svc.category,
  price: null,
  priceLabel: null,
  shortDesc: svc.description,
  features: svc.features,
  requirements: svc.requirements,
  process: svc.process,
  contentHtml: "content" in svc ? (svc.content ?? null) : null,
  isPublished: true,
  sortOrder: idx + 1,
}));

export default function ServicesSection({
  services,
}: {
  services?: PublicService[];
}) {
  const [activeTab, setActiveTab] = useState<Tab>("merek");
  const list = services && services.length > 0 ? services : FALLBACK_SERVICES;
  const filtered = list.filter((s) => s.category === activeTab);

  return (
    <>
      <section id="layanan" className="bg-slate-50 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <span className="mb-3 inline-flex items-center rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
              Layanan Utama
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl md:text-4xl">
              Solusi Lengkap untuk Brand &amp; Toko Online Anda
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Harga transparan langsung dari sistem kami — mulai dari
              perlindungan hukum hingga akselerasi Official Store.
            </p>
          </div>

          <div className="mb-10 flex justify-center">
            <div
              className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm"
              role="tablist"
              aria-label="Kategori layanan"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-selected={activeTab === tab.id}
                  role="tab"
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 sm:px-5 sm:py-2.5 ${
                    activeTab === tab.id
                      ? "bg-emerald-800 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="mx-auto max-w-5xl"
            role="tabpanel"
            aria-label={
              activeTab === "merek"
                ? "Layanan HKI Merek"
                : activeTab === "cipta"
                  ? "Layanan HKI Hak Cipta"
                  : "Layanan E-Commerce"
            }
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filtered.map((service) => {
                const isPopular = POPULAR_SLUGS.has(service.slug);
                const topFeatures = service.features.slice(0, 3);
                return (
                  <Link
                    key={service.slug}
                    href={`/layanan/${service.slug}`}
                    className={`group relative flex h-full flex-col rounded-2xl bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-7 ${
                      isPopular
                        ? "border border-emerald-400 shadow-md shadow-emerald-950/5 ring-1 ring-emerald-200/70"
                        : "border border-slate-200/90 shadow-sm hover:border-emerald-300"
                    }`}
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-800 sm:text-xl">
                        {service.title}
                      </h3>
                      {isPopular && (
                        <span className="inline-flex flex-shrink-0 items-center rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
                          Paling Populer
                        </span>
                      )}
                    </div>

                    <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {service.shortDesc}
                    </p>

                    {topFeatures.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {topFeatures.map((feat) => (
                          <li
                            key={feat}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            <svg
                              className="h-3.5 w-3.5 flex-shrink-0 text-emerald-600"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Estimasi Biaya
                        </p>
                        <p className="text-base font-extrabold text-emerald-800 sm:text-lg">
                          {service.priceLabel || "Hubungi Kami"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition-colors group-hover:bg-emerald-800 group-hover:text-white sm:text-sm">
                        <span>Lihat Detail</span>
                        <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/layanan"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 shadow-sm transition-colors hover:border-emerald-700 hover:text-emerald-800"
              >
                <span>Lihat Semua Katalog Layanan</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FAQSection category={FAQ_CATEGORY_MAP[activeTab]} />
    </>
  );
}
