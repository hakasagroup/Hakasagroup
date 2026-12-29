# HAKASA Group — Master Workflow Konten, Marquee Klien & Konversi B2B (Fase 7A–7E)

Dokumen ini adalah **SOP & blueprint resmi** untuk peningkatan konten, kredibilitas klien, katalog E-Commerce, konsistensi harga, dan penangkapan prospek B2B pada website `hakasagroup.com` (staging `*.workers.dev`). Semua pekerjaan tetap tunduk pada aturan utama di [WORKFLOW.md](./WORKFLOW.md) dan sistem desain di [REDESIGN_WORKFLOW.md](./REDESIGN_WORKFLOW.md).

---

## 1. Prinsip & Batasan Wajib
1. **0 Fitur Rusak:** Seluruh backend Cloudflare Workers, database **D1 (`drizzle-orm`)**, CMS (`/admin/*`), **RBAC**, **Invoice PDF**, **Redirect 308**, dan kesiapan **Turnstile** wajib tetap utuh 100%.
2. **Disiplin Hemat Limit:** Kerjakan **1 sub-fase per giliran** (7A → 7B → 7C → 7D → 7E), verifikasi `npx tsc --noEmit` + `npx opennextjs-cloudflare build`, commit Git bersih, deploy ke staging, lalu push ke GitHub `origin/main`.
3. **Zero Gimmick & Jujur:** Tidak ada testimoni anonim, tidak ada harga dobel yang membingungkan, dan tidak membocorkan detail teknis "dapur" operasional ke publik.
4. **Kredit Sumber Resmi:** Semua artikel yang dirangkum/dikurasi dari DJKI (`dgip.go.id`) **wajib** mencantumkan kredit sumber resmi beserta tautan asli di akhir artikel.

---

## 2. Roadmap Eksekusi (Fase 7A–7E)

### Fase 7A — Kurasi & Publikasi Artikel SEO dari DJKI (`dgip.go.id`)
- **Sumber resmi (3 URL):**
  1. `https://dgip.go.id/artikel/list-artikel-berita?kategori=liputan-humas` → Kategori: **`Liputan Humas DJKI`** (`liputan-humas-djki`)
  2. `https://dgip.go.id/artikel/list-artikel-berita?kategori=agenda-ki` → Kategori: **`Agenda KI`** (`agenda-ki`)
  3. `https://dgip.go.id/artikel/list-artikel-berita?kategori=ki-komunal` → Kategori: **`KI Komunal`** (`ki-komunal`)
- **Ketentuan wajib:**
  - Ambil maksimal **5 artikel terbaru** dari masing-masing URL (total maks. 15 artikel).
  - **Urut dari terbaru ke terlama** berdasarkan tanggal publikasi asli DJKI.
  - Field tanggal artikel (`created_at` & `published_at`) **wajib sama persis dengan tanggal yang tertera pada artikel di `dgip.go.id`**.
  - Masukkan setiap artikel ke **kategori yang sesuai** di tabel `categories` & `articles` D1.
  - **SEO-Friendly sebelum iklan:** judul tajam, slug bersih unik, `excerpt` ringkas, `meta_title`, `meta_desc` (<= 160 karakter), `keywords` relevan, struktur HTML rapi (`<h2>`, `<h3>`, `<p>`, `<ul>`), plus CTA internal halus ke layanan HAKASA (`/layanan/daftar-merek`, `/layanan/daftar-hak-cipta`, dll.).
  - **Wajib blok kredit sumber di akhir setiap artikel:**
    > *Sumber resmi: Direktorat Jenderal Kekayaan Intelektual (DJKI) Kemenkumham RI — [Judul/Link artikel asli di dgip.go.id]. Konten dirangkum & diadaptasi untuk tujuan edukasi oleh Tim HAKASA Group.*
- **Penyimpanan:** dimasukkan langsung ke **Cloudflare D1 remote** (dan script seed/import di-ignore jika perlu atau bersih tanpa secret) sehingga otomatis tayang di `/artikel`, `/admin/articles`, dan `sitemap.xml`.
- **Selesai jika:** halaman `/artikel` menampilkan hingga 15 artikel DJKI terbaru terurut rapi, filter kategori berfungsi, metadata SEO & kredit sumber tampil di setiap artikel.

### Fase 7B — Dual Client Logo Marquee (Pengganti Testimoni)
- Hapus/ganti blok **Testimoni anonim** (`Klien E-Commerce Retail`) di beranda (`src/app/page.tsx`) dengan komponen **`ClientMarquee.tsx`**.
- **Struktur 2 section terpisah** (animasi CSS murni berjalan halus dari **kiri ke kanan**, kecepatan sedang, otomatis *pause on hover*, tanpa library berat):
  1. **Atas — Klien Shopee Mall / Official Store**
  2. **Bawah — Klien Pendaftaran Merek (HKI)**
- **Siap diisi logo asli kapan saja:**
  - Data daftar logo terpusat di `src/data/clients.ts` (`shopeeMallClients`, `merekClients`).
  - Folder aset disiapkan: `public/clients/shopee-mall/` dan `public/clients/merek/`.
  - Jika belum ada file logo asli di folder tersebut, tampilkan slot tipografi/bingkai bersih yang siap diganti (tanpa logo palsu atau gambar rusak).
- **Selesai jika:** animasi marquee kiri → kanan mulus di desktop & mobile, 0 horizontal overflow, mudah ditambah/ganti logo oleh Bos.

### Fase 7C — Update Katalog Layanan E-Commerce (`Mulai dari Rp 5 Jutaan`)
- Target layanan di D1 (`services`):
  - `setup-shopee-mall`
  - `setup-tiktok-mall`
  - `setup-lazada-lazmall`
- **Harga:**
  - `price`: `5000000`
  - `price_label`: **`Mulai dari Rp 5 Jutaan`**
- **Persyaratan diringkas rapi (4 kelompok tanpa membocorkan "dapur asli" teknis seperti NITKU, pemisahan kelas teknis, dll.):**
  1. **Legalitas Badan Usaha:** Dokumen legalitas perusahaan (PT) yang aktif beserta identitas penanggung jawab.
  2. **Legalitas Brand & HKI:** Bukti kepemilikan atau pendaftaran merek resmi atas nama badan usaha.
  3. **Aset & Otorisasi Toko:** Logo brand beresolusi baik, tanda tangan digital, serta email aktif khusus pengelolaan toko.
  4. **Dokumen Khusus (Bila Berlaku):** Izin edar BPOM (untuk produk kosmetik/herbal/kesehatan) atau Surat Otorisasi Brand / LOA (bagi distributor atau reseller resmi).
- **Selesai jika:** tab `E-Commerce` di beranda, halaman `/layanan`, dan detail `/layanan/setup-*` semuanya menampilkan `Mulai dari Rp 5 Jutaan` & persyaratan ringkas profesional langsung dari D1.

### Fase 7D — Single Source of Truth Harga di `/layanan/[slug]`
- Hapus blok kotak harga statis ganda yang tertanam di dalam `content_html` lama (layanan `merek` & `cipta`) di database D1 dan `src/data/services.ts`.
- Pastikan harga **hanya tampil di 1 tempat utama** — yaitu komponen dinamis **`ESTIMASI BIAYA`** yang ditarik langsung dari kolom `price_label` D1 (`/admin/layanan`).
- **Selesai jika:** setiap kali Bos mengubah harga di `/admin/layanan`, tidak ada lagi angka lama yang tertinggal di isi halaman detail layanan.

### Fase 7E — Form "Minta Penawaran / Quotation" B2B di Beranda
- Buat komponen `src/components/home/QuoteForm.tsx` bergaya Deep Emerald + Warm Amber yang rapi dan ringkas:
  - Input: **Nama Lengkap**, **Nama Perusahaan / Brand**, **Pilih Layanan** (tarik dinamis dari `services` D1), **Nomor WhatsApp**, **Email** *(opsional)*, **Catatan Singkat** *(opsional)*.
  - Terintegrasi **Cloudflare Turnstile** (otomatis aktif saat `NEXT_PUBLIC_TURNSTILE_SITE_KEY` disetel).
  - Submit ke **`POST /api/leads`** (format `source: "Form Penawaran: [Layanan]"`, simpan catatan/perusahaan/layanan di kolom `notes`) sehingga langsung masuk ke **`/admin/leads`** + notifikasi admin!
- Pasang di beranda (`src/app/page.tsx`) sebelum Footer (berdampingan atau terpisah rapi dengan CTA Cek Merek WA agar UMKM & B2B sama-sama terlayani).
- **Selesai jika:** submit form masuk ke D1 `leads`, muncul di `/admin/leads` dengan nama brand & layanan yang dipilih, 0 error console, dan 0 overflow di mobile.

---

## 3. Item yang Sengaja Di-skip Sementara (Sesuai Arahan Bos)
- **Logo Resmi HAKASA** (menunggu file final dari Bos)
- **Email Routing `consulting@hakasagroup.com`** (dikerjakan 1× jalan setelah transfer domain `hakasagroup.com` masuk ke Cloudflare)
- **Aktivasi Turnstile Production Keys** (bersamaan dengan cutover domain `hakasagroup.com`)

---

## 4. Ringkasan Checkpoint Tiap Sub-Fase
| Sub-Fase | Target Utama | Status |
|---|---|---|
| **7A** | 15 artikel SEO terbaru dari 3 link `dgip.go.id` (tanggal asli + kredit + kategori) | ⏳ Pending |
| **7B** | Dual Client Logo Marquee kiri → kanan (`Shopee Mall` atas, `Merek` bawah) | ⏳ Pending |
| **7C** | Layanan E-Commerce: `Mulai dari Rp 5 Jutaan` + syarat ringkas profesional | ⏳ Pending |
| **7D** | Rapikan harga dobel di `/layanan/[slug]` (1 sumber dari D1) | ⏳ Pending |
| **7E** | Form `Minta Penawaran / Quotation` B2B terhubung ke `/admin/leads` | ⏳ Pending |
