const STATS = [
  { value: "14+", label: "Layanan HKI & Mall" },
  { value: "1–3 Hari", label: "Estimasi Filing DJKI" },
  { value: "100%", label: "Online & Terpantau" },
  { value: "Rp 0", label: "Biaya Tersembunyi" },
];

export default function StatsBar() {
  return (
    <section
      aria-label="Ringkasan Keunggulan Layanan"
      className="bg-emerald-950 text-white"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center text-center lg:border-r lg:border-emerald-800/70 lg:last:border-r-0"
            >
              <dt className="order-2 mt-1 text-xs font-medium text-emerald-200 sm:text-sm">
                {stat.label}
              </dt>
              <dd className="order-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
