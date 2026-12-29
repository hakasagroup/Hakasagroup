const REASONS = [
  {
    title: "Transparansi Harga",
    description:
      "Tidak ada biaya tersembunyi. Penawaran harga jelas sejak awal termasuk rincian PNBP DJKI dan opsi jasa Konsultan HKI.",
    chipClass: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    icon: (
      <svg
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    title: "Proses 100% Praktis",
    description:
      "Konsultasi dan pemberkasan sepenuhnya dilakukan online via WhatsApp. Anda fokus mengembangkan bisnis, kami urus legalitasnya.",
    chipClass: "bg-amber-50 text-amber-700 border-amber-200/70",
    icon: (
      <svg
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    title: "Monitoring Berkala",
    description:
      "Pelaporan progres rutin di setiap tahap pemeriksaan DJKI hingga sertifikat resmi atau persetujuan Mall terbit.",
    chipClass: "bg-teal-50 text-teal-700 border-teal-200/70",
    icon: (
      <svg
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
        />
      </svg>
    ),
  },
  {
    title: "Pengalaman Ekstensif",
    description:
      "Berpengalaman mendampingi verifikasi Official Store (Shopee Mall, TikTok Shop, LazMall) dan administrasi HKI berbagai brand lokal.",
    chipClass: "bg-slate-100 text-slate-700 border-slate-200",
    icon: (
      <svg
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
];

export default function WhyChooseUs() {
  return (
    <section
      aria-labelledby="why-choose-us-heading"
      className="border-t border-slate-100 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <span className="mb-3 inline-flex items-center rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
            Keunggulan HAKASA
          </span>
          <h2
            id="why-choose-us-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl md:text-4xl"
          >
            Mengapa Memilih HAKASA Group?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Standar layanan legalitas Kekayaan Intelektual yang terukur,
            praktis, dan profesional untuk melindungi aset bisnis Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason) => (
            <div
              key={reason.title}
              className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md sm:p-7"
            >
              <div
                className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border ${reason.chipClass}`}
              >
                {reason.icon}
              </div>

              <h3 className="mb-2.5 text-lg font-bold text-slate-900">
                {reason.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {reason.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
