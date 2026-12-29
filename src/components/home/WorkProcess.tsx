const STEPS = [
  {
    number: "01",
    title: "Konsultasi & Analisis",
    description:
      "Diskusikan kebutuhan dan pengecekan potensi merek secara gratis — kami membantu menilai kelas DJKI dan strategi terbaik.",
  },
  {
    number: "02",
    title: "Pengumpulan Berkas",
    description:
      "Kirimkan dokumen dasar secara online melalui WhatsApp tanpa perlu tatap muka — praktis dari mana saja.",
  },
  {
    number: "03",
    title: "Eksekusi & Filing",
    description:
      "Tim HAKASA memproses pengajuan resmi ke sistem DJKI atau platform E-Commerce Mall yang Anda tuju.",
  },
  {
    number: "04",
    title: "Selesai & Terlindungi",
    description:
      "Tanda terima, sertifikat, atau persetujuan Official Store terbit dan aset bisnis Anda siap berkembang lebih aman.",
  },
];

export default function WorkProcess() {
  return (
    <section
      aria-labelledby="work-process-heading"
      className="border-y border-slate-200/70 bg-slate-50 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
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
            Fokus mengembangkan bisnis Anda — biarkan tim kami menangani alur
            administrasi dan pendampingannya dari awal hingga tuntas.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md sm:p-7"
            >
              <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-800 text-base font-extrabold text-white shadow-sm">
                {step.number}
              </span>
              <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
