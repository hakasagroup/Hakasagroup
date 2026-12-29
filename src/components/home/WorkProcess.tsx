const STEPS = [
  {
    number: "01",
    title: "Konsultasi & Analisis",
    description:
      "Diskusikan kebutuhan dan pengecekan potensi merek secara gratis — kami menganalisis kelas DJKI dan strategi terbaik.",
  },
  {
    number: "02",
    title: "Pengumpulan Berkas",
    description:
      "Kirim dokumen dasar secara online melalui WhatsApp tanpa perlu tatap muka — praktis dari mana saja.",
  },
  {
    number: "03",
    title: "Eksekusi & Filing",
    description:
      "Tim HAKASA mengajukan permohonan resmi ke sistem DJKI atau platform E-Commerce Mall yang dituju.",
  },
  {
    number: "04",
    title: "Selesai & Terlindungi",
    description:
      "Sertifikat atau verifikasi Official Store terbit, aset brand Anda terlindungi dan siap bertumbuh.",
  },
];

const TRACKING_STAGES = [
  {
    label: "Penelusuran & Analisis Merek",
    note: "Cek persamaan kelas DJKI selesai",
    status: "Selesai",
    state: "done" as const,
  },
  {
    label: "Pengajuan Filing DJKI",
    note: "Tanda terima permohonan terbit",
    status: "Selesai",
    state: "done" as const,
  },
  {
    label: "Pemeriksaan Substantif",
    note: "Monitoring berkala oleh tim HAKASA",
    status: "Berjalan",
    state: "active" as const,
  },
  {
    label: "Sertifikat Resmi Terbit",
    note: "Perlindungan hukum 10 tahun",
    status: "Menunggu",
    state: "pending" as const,
  },
];

export default function WorkProcess() {
  return (
    <section
      aria-labelledby="work-process-heading"
      className="border-y border-slate-200/70 bg-slate-50 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Kiri: 4 Langkah Kerja */}
          <div className="lg:col-span-6">
            <span className="mb-3 inline-flex items-center rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
              Cara Kerja
            </span>
            <h2
              id="work-process-heading"
              className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl md:text-4xl"
            >
              Proses Kerja yang Transparan &amp; Bebas Ribet
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Fokus pada pengembangan brand Anda — tim kami menangani alur
              pendaftaran dan pemantauan dari awal hingga tuntas.
            </p>

            <ol className="mt-8 space-y-5">
              {STEPS.map((step, idx) => (
                <li key={step.number} className="relative flex items-start gap-4">
                  {idx < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-5 top-11 h-[calc(100%-0.75rem)] w-px bg-emerald-200"
                    />
                  )}
                  <span className="relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-sm font-extrabold text-white shadow-sm">
                    {step.number}
                  </span>
                  <div className="pt-0.5">
                    <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Kolom Kanan: UI Mockup Tracking Progres HKI */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-7">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Ilustrasi Tracking Progres
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                    Status Permohonan HKI
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    Agenda DJKI · Kelas 35 (Perdagangan &amp; Online)
                  </p>
                </div>
                <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-emerald-500"
                  />
                  Terpantau
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Progres Tahapan</span>
                  <span className="text-emerald-800">3 dari 4 tahap</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-700 to-emerald-500" />
                </div>
              </div>

              {/* Timeline items */}
              <ul className="mt-6 space-y-3">
                {TRACKING_STAGES.map((stage) => (
                  <li
                    key={stage.label}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                      stage.state === "active"
                        ? "border-amber-200 bg-amber-50/70"
                        : stage.state === "done"
                          ? "border-emerald-200/80 bg-emerald-50/50"
                          : "border-slate-200/80 bg-slate-50/70"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          stage.state === "done"
                            ? "bg-emerald-700 text-white"
                            : stage.state === "active"
                              ? "bg-amber-500 text-white"
                              : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {stage.state === "done"
                          ? "✓"
                          : stage.state === "active"
                            ? "•"
                            : "○"}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {stage.label}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {stage.note}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        stage.state === "done"
                          ? "bg-emerald-100 text-emerald-800"
                          : stage.state === "active"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {stage.status}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 rounded-lg bg-slate-50 px-3.5 py-2.5 text-center text-xs font-medium text-slate-600">
                Update progres rutin dikirim langsung ke WhatsApp Anda.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
