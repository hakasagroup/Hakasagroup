const AUTHORITY_BADGES = [
  { label: "DJKI KEMENKUMHAM" },
  { label: "SHOPEE MALL" },
  { label: "TIKTOK SHOP" },
  { label: "LAZADA LAZMALL" },
];

const INDUSTRY_CHIPS = [
  "Brand F&B & Kuliner",
  "Fashion & Kecantikan",
  "UMKM & Retail Online",
  "Startup & Agensi Digital",
];

export default function TrustBadges() {
  return (
    <section
      aria-label="Otoritas & Segmen Klien"
      className="border-y border-slate-200/70 bg-slate-50 py-10 sm:py-12"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Mematuhi standar &amp; terintegrasi dengan:
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {AUTHORITY_BADGES.map((badge) => (
              <li
                key={badge.label}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-slate-700 shadow-sm sm:text-sm"
              >
                {badge.label}
              </li>
            ))}
          </ul>
        </div>

        <div
          aria-hidden="true"
          className="mx-auto mb-8 h-px w-24 bg-slate-200"
        />

        <div className="text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Melayani berbagai segmen bisnis di Indonesia:
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {INDUSTRY_CHIPS.map((chip) => (
              <li
                key={chip}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-4 py-1.5 text-xs font-semibold text-emerald-900 sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                />
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
