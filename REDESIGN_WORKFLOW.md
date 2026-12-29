# HAKASA Group — Master Workflow Redesign Profesional (Fase 6A–6D)

Dokumen ini adalah **SOP & blueprint resmi** untuk peningkatan desain visual dan arsitektur konversi website `hakasagroup.com` berdasarkan hasil audit kompetitor (`easylegal.id` & `easylegal.id/jasa-pengurusan-merek-gads/`), dengan tetap mematuhi seluruh aturan utama di [WORKFLOW.md](./WORKFLOW.md).

---

## 1. Prinsip Utama & Batasan (Non-Negotiable)
1. **Dilarang Menghapus / Merusak Fitur Fase 0–5:**
   - Backend Cloudflare Workers (`@opennextjs/cloudflare`), database **Cloudflare D1 (`drizzle-orm`)**, CMS (`/admin/layanan`, `/admin/pengaturan`, `/admin/articles`, `/admin/categories`, `/admin/leads`), **RBAC** (`/admin/users`, `/admin/akun`), **Invoice Generator & Print PDF** (`/admin/invoices`), **Redirect 301/308**, dan kesiapan **Cloudflare Turnstile** **harus tetap utuh 100%**.
2. **Data Tetap Dinamis dari D1:**
   - Seluruh daftar layanan, harga (`priceLabel`), nomor WhatsApp, email, alamat, dan SEO default **wajib** ditarik dari `getPublishedServices()` dan `getSiteSettings()` — tidak boleh kembali di-*hardcode* di UI.
3. **Identitas Brand HAKASA (Bukan Meniru Merah EasyLegal):**
   - **Primary:** Deep Emerald (`emerald-950`, `emerald-900`, `emerald-800`, `emerald-700`)
   - **Accent CTA:** Warm Amber (`amber-500`, `amber-600`)
   - **Surface & Netral:** Crisp White (`#FFFFFF`), Soft Slate (`slate-50`, `slate-100`), Dark Navy/Slate Typography (`slate-900`, `slate-600`)
   - **WhatsApp FAB:** Hijau WhatsApp (`#25D366`) khusus tombol WA melayang.
4. **Zero Gimmick Policy (Pelajaran dari Audit EasyLegal):**
   - ❌ Tidak ada popup promo agresif yang mengganggu pembacaan.
   - ❌ Tidak ada kupon undian/hadiah gimmicky atau bonus dokumen generik yang menurunkan kredibilitas konsultan hukum.
   - ❌ Tidak ada spam ratusan link SEO kota di halaman landing.
   - ❌ Tidak ada testimoni palsu/tidak relevan atau banner lintas topik.
   - ❌ Tidak boleh ada gambar rusak (`broken img`), grid harga *horizontal overflow*, atau ruang kosong akibat animasi *scroll-reveal*.
5. **Penyimpanan Aset Ringan & Gratis:**
   - Semua gambar baru disimpan di `public/images/` dan dilayani melalui **Cloudflare `ASSETS`** (CDN statis gratis), sehingga ukuran Worker bundle tetap kecil (~1.2 MB gzip, jauh di bawah batas 3 MiB Free Tier).

---

## 2. Ringkasan Strategi Desain (Hasil Audit Kompetitor)
- **Diambil & Diadaptasi dari EasyLegal:**
  - Hero **split 2 kolom** (kiri: headline 2-warna + dual CTA + 3 checkmark; kanan: visual editorial + kartu glassmorphism status permohonan merek DJKI).
  - **Stat Bar kontras tinggi** (4 metrik jujur & terukur menempel di bawah Hero).
  - Grid **kartu layanan & harga transparan** berhierarki (badge `Paling Populer` pada `daftar-merek`, harga live D1, deskripsi singkat scannable).
  - **Mockup UI "Tracking Progres Permohonan HKI"** di samping 4 langkah alur kerja.
  - **Pemisahan syarat Perorangan vs Badan Usaha (PT/CV)** dalam 2 kartu berdampingan + *callout box* catatan hukum penting.
  - Footer kaya informasi (jam operasional, trust note, kontak resmi, rapi di semua lebar layar).
- **Kelebihan HAKASA yang Dipertahankan:**
  - Desain bersih *Modern Legal-Tech*, palet warna Emerald yang lebih *trustworthy*, navigasi ringkas, dan kendali penuh lewat CMS D1.

---

## 3. Standar Visual & Aset Gambar (`image-generator` / Nano Banana)
Semua aset gambar dibuat khusus sesuai palet warna HAKASA (**emerald, slate, warm amber, white**), tanpa teks acak/typo di dalam gambar:

| File Target | Kegunaan | Rasio / Catatan |
|---|---|---|
| `public/images/hero-hakasa.png` | Visual utama di kolom kanan Hero | Landscape / 4:3, nuansa konsultan legal-tech & e-commerce modern, pencahayaan bersih emerald/slate |
| `public/og-image.png` *(update `layout.tsx`)* | Preview link saat dibagikan ke WhatsApp, LinkedIn, X | `1200×630` landscape profesional |
| `public/images/about-office.png` | Visual konsultasi bisnis / kantor modern di `/tentang-kami` | Landscape / 16:9, bersih & korporat |
| *(Opsional)* `public/images/cat-merek.png`, `cat-cipta.png`, `cat-ecommerce.png` | Ilustrasi kartu kategori layanan | Hanya dibuat jika dibutuhkan di Fase 6D |

> Catatan: Gambar dari `image-generator` dapat langsung dipasang di **Fase 6A** (khusus `hero-hakasa.png` jika Bos setuju) atau sekaligus di **Fase 6D**.

---

## 4. Roadmap Sub-Fase Eksekusi (Fase 6A–6D)

### Fase 6A — Hero Split 2-Kolom + UI Mockup + Emerald Stat Bar *(Model: Gemini Helium)*
- **File target:**
  - `src/components/home/Hero.tsx`: ubah menjadi layout **split 2 kolom** — kiri: eyebrow pill, headline 2 warna (`slate-950` + `emerald-800`), subtitle, dual CTA (`Cek Merek Gratis` / WA dinamis + `Lihat Layanan`), 3 checkmark singkat (`100% Online`, `Transparan`, `Terpantau`). Kanan: frame visual modern + kartu **glassmorphism `Status Permohonan Merek · DJKI`** murni Tailwind/SVG (siap dipasangi `public/images/hero-hakasa.png`).
  - `src/components/home/StatsBar.tsx` *(baru)*: strip **`emerald-950`/`emerald-900`** 4 kolom jujur (`100% Online & Terpantau`, `14+ Layanan HKI & Mall`, `1–3 Hari Kerja Filing`, `0 Biaya Tersembunyi`).
  - `src/app/page.tsx`: sisipkan `<StatsBar />` di bawah `<Hero />` dan teruskan `whatsapp={settings.whatsapp}` ke `<Hero />`.
- **Selesai jika:** Hero tidak lagi polos/rata tengah, tampil tajam di desktop & mobile, 0 error TypeScript/build, deploy staging sukses.

### Fase 6B — Upgrade `ServicesSection`, `WhyChooseUs` & `WorkProcess` *(Model: Gemini Helium)*
- **File target:**
  - `src/components/home/ServicesSection.tsx`: ubah list layanan satu baris menjadi **grid 2 kolom kartu layanan profesional** lengkap dengan badge `Paling Populer` pada `daftar-merek`, harga live D1 (`priceLabel`), `shortDesc`, dan ikon crisp — tetap memakai 3 tab (`HKI Merek`, `HKI Hak Cipta`, `E-Commerce`).
  - `src/components/home/WhyChooseUs.tsx`: kartu keunggulan dengan ikon SVG tajam di chip berwarna lembut + hierarchy tipografi tegas.
  - `src/components/home/WorkProcess.tsx`: layout split — kiri 4 langkah bernomor (`01–04`), kanan kartu mockup UI **`Tracking Progres Permohonan HKI`** (`Penelusuran Merek ✓`, `Pengajuan DJKI ✓`, `Pemeriksaan Substantif • Proses`, `Sertifikat Terbit`) murni Tailwind.
- **Selesai jika:** semua data layanan & harga tetap 100% live dari D1, tidak ada horizontal overflow, build & deploy staging sukses.

### Fase 6C — Polish `/layanan/[slug]`, `/tentang-kami` & `Footer` *(Model: Gemini Helium)*
- **File target:**
  - `src/app/layanan/[slug]/page.tsx`: tampilkan kartu **Syarat Perorangan vs Badan Usaha (PT/CV)** berdampingan (untuk layanan yang belum memakai `contentHtml` khusus atau sebagai ringkasan terstruktur), *callout box* catatan hukum rapi, dan CTA WA dinamis.
  - `src/components/home/Footer.tsx`: tambahkan **jam operasional** (`Senin–Sabtu, 09.00–17.00 WIB`) & trust note layanan resmi tanpa memotong email di viewport sempit.
  - `src/app/tentang-kami/page.tsx`: perkuat tata letak profil perusahaan, visi & misi, pendekatan kerja, dan CTA konsultasi.
- **Selesai jika:** halaman detail layanan, tentang kami, dan footer terlihat setara konsultan legal-tech mapan; build & deploy staging sukses.

### Fase 6D — Generasi & Integrasi Aset Gambar + Final QA *(Model: Gemini Helium + `image-generator` + Chrome DevTools)*
- Generate aset gambar lewat `image-generator` (Nano Banana): `hero-hakasa.png`, `og-image.png`, `about-office.png`.
- Optimasi & pasang ke komponen (`Hero.tsx`, `layout.tsx`, `tentang-kami/page.tsx`) dengan `alt` deskriptif.
- Audit visual & performa pada lebar **`1440px`**, **`1024px`**, dan **`390px`** (mobile): **0 horizontal overflow**, **0 broken image**, **0 console error**.
- Deploy final staging ke `*.workers.dev` → lanjut checklist cutover domain `hakasagroup.com` di [WORKFLOW.md](./WORKFLOW.md).

---

## 5. Aturan Hemat Limit & Checkpoint (Wajib Setiap Sub-Fase)
1. Kerjakan **1 sub-fase per giliran** (jangan gabung 6A + 6B + 6C sekaligus).
2. Gunakan **Gemini Helium (Medium)** untuk slicing UI Tailwind (6A–6C).
3. Verifikasi lokal tiap sub-fase: `npx tsc --noEmit` + `npx opennextjs-cloudflare build`.
4. Buat commit Git bersih tiap sub-fase (`feat(ui): phase 6a ...`, dst.) lalu deploy ke `https://hakasagroup.hakasagroup-consulting.workers.dev`.
5. **Minta persetujuan Bos** sebelum mengganti aset final logo perusahaan, mengaktifkan layanan berbayar, atau memindahkan DNS/domain produksi.
