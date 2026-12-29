# HAKASA Group — Master Workflow & SOP Pengembangan

Dokumen ini adalah **aturan kerja resmi** (SOP & blueprint) untuk pengembangan ulang website `hakasagroup.com` di folder `(Web)Hakasa`. Semua pekerjaan teknis, desain, keamanan, dan deployment mengikuti dokumen ini agar hasil **maksimal, aman, rapi, dan hemat limit harian**.

---

## 1. Tujuan & Strategi Utama
- **Misi:** Membangun website resmi `hakasagroup.com` yang modern, cepat, SEO-friendly, dan memiliki backend/CMS lengkap di bawah kendali penuh akun sendiri (bebas hosting patungan).
- **Platform Target:** **100% Cloudflare Ecosystem (Free Tier friendly)**
  - Compute / Hosting: **Cloudflare Workers** via `@opennextjs/cloudflare` (Next.js full-stack)
  - Database: **Cloudflare D1** (SQLite serverless) + **Drizzle ORM**
  - Storage File (gambar artikel, logo, PDF): **Cloudflare R2** *(opsi fallback sementara: URL eksternal / aset statis `public/` sampai R2 diaktifkan)*
  - Keamanan Form Publik: **Cloudflare Turnstile**
  - Email Bisnis (setelah cutover domain): **Cloudflare Email Routing** (`consulting@hakasagroup.com` → Gmail utama)
- **Strategi Launch (Staging-First):**
  1. Seluruh fitur dibangun & dites dulu di **domain gratisan Cloudflare (`*.workers.dev`)**.
  2. Setelah **100% fix, rapi, dan disetujui Boss**, baru lakukan transfer domain `hakasagroup.com` ke Cloudflare.
  3. Hubungkan domain → aktifkan SSL Full (Strict), redirect 301 URL lama, & Email Routing dalam **1× cutover bersih**.
- **Strategi Data:**
  - Belum ada data produksi/artikel lama yang wajib diselamatkan dari `prisma/dev.db` → kita mulai dengan **skema database baru yang bersih**.
  - **Daftar layanan & harga resmi** yang sudah ada di `src/data/services.ts` tetap dipertahankan sebagai **data seed awal** untuk tabel `services` agar tidak mengetik ulang dari nol.

---

## 2. Peraturan Kerja Wajib (Company Rules)

### A. Disiplin Hemat Limit & Efisiensi
1. **1 Fase = 1 Target Jelas:** Tidak mencampur migrasi database, redesign total, dan fitur baru dalam satu putaran eksekusi.
2. **Rancang Dulu, Baru Coding:** Kunci skema & kontrak API sebelum menulis UI atau route baru.
3. **Cek Dokumentasi Versi Tepat:** Gunakan **Context7** untuk API sensitif versi (Next.js `16.4`, `@opennextjs/cloudflare`, Drizzle, Cloudflare D1/R2) — jangan menebak API lama.
4. **Minim Baca Ulang & Edit Presisi:** Baca hanya file yang relevan dengan fase aktif; lakukan perubahan tepat sasaran tanpa menyentuh file yang tidak perlu.
5. **Verifikasi Lokal Sebelum Deploy:** Jalankan `npm run build` (dan cek tipe/lint) secara lokal sebelum push atau deploy ke Cloudflare.
6. **Checkpoint Git per Fase:** Setiap fase yang selesai dan lolos tes wajib di-commit rapi ke Git sebagai titik aman (*rollback point*).
7. **Pemilihan Model Cerdas:**
   - **Gemini Neon** (atau **Orchestrator (Neon)**): arsitektur, skema DB, migrasi Cloudflare/D1, auth/RBAC, debug error sulit.
   - **Gemini Helium (Medium)**: bersih-bersih file, slicing UI Tailwind, CRUD rutin, revisi copywriting.
   - **Gemini Carbon**: hanya dipakai darurat jika mentok pada bug arsitektur yang sangat rumit.

### B. Standar Keamanan & Kualitas Kode
1. **Dilarang Commit Rahasia / Data Lokal:** `.env*`, `.dev.vars`, `*.db`, `*.db-journal`, `*.log`, dan kredensial wajib ada di `.gitignore`.
2. **Runtime Edge-Compatible:** Tidak memakai native C++ addon (seperti `bcrypt` native) atau filesystem tulis (`fs.writeFile` ke `public/uploads/`). Gunakan **Web Crypto API** (PBKDF2/SHA-256) untuk password hashing dan cookie session terenkripsi (`HttpOnly`, `Secure`, `SameSite=Lax`).
3. **Kontrol Akses (RBAC):**
   - `SUPER_ADMIN`: akses penuh + kelola akun tim, pengaturan global, layanan, artikel, leads, & invoice.
   - `ADMIN`: kelola layanan, harga, artikel, leads, & invoice (tidak bisa hapus/ubah `SUPER_ADMIN`).
   - `EDITOR`: kelola artikel & kategori saja.
4. **Proteksi API:**
   - Semua endpoint publik (`GET /api/articles`, `sitemap.ts`) wajib memfilter `isPublished = true`.
   - Semua endpoint mutasi (`POST/PATCH/DELETE`) dan pembacaan data sensitif (`/api/leads`, `/api/invoices`, `/api/users`) wajib memverifikasi session & role di server.
   - Endpoint publik `POST /api/leads` wajib validasi input & dilindungi **Cloudflare Turnstile** sebelum go-live.
5. **Sanitasi Konten & SEO:**
   - Setiap halaman publik memiliki `<title>`, `meta description`, Open Graph (`og-image`), canonical URL, dan `sitemap.xml` dinamis.
   - Tidak ada URL layanan duplikat (satukan `/layanan/pendaftaran-merek` → 301 ke `/layanan/daftar-merek`).
   - Bebas placeholder kotak abu-abu / teks dummy saat go-live.

### C. Standar Komunikasi & Approval
- **Update Singkat & Transparan:** Setiap selesai satu fase, laporkan: apa yang diubah, hasil test/build, dan langkah berikutnya.
- **Minta Persetujuan Boss** sebelum: mengubah skema besar yang menghapus data, mengaktifkan layanan berbayar, atau mengubah DNS/domain produksi.

---

## 3. Cetak Biru Database (`Cloudflare D1` + `Drizzle ORM`)

| Tabel | Fungsi Utama | Kolom Inti |
|---|---|---|
| `users` | Akun admin & Super Akun | `id`, `email` (unique), `name`, `passwordHash`, `role` (`SUPER_ADMIN`/`ADMIN`/`EDITOR`), `isActive`, `createdAt`, `updatedAt` |
| `services` | Layanan & harga dinamis (otomatis tampil di frontend) | `id`, `slug` (unique), `title`, `category` (`merek`/`cipta`/`ecommerce`), `price`, `priceLabel`, `shortDesc`, `featuresJson`, `requirementsJson`, `processJson`, `contentHtml`, `isPublished`, `sortOrder`, `updatedAt` |
| `categories` | Kategori artikel SEO | `id`, `name` (unique), `slug` (unique), `createdAt` |
| `articles` | Artikel edukasi SEO-friendly | `id`, `title`, `slug` (unique), `categoryId`, `imageUrl`, `excerpt`, `contentHtml`, `metaTitle`, `metaDesc`, `keywords`, `isPublished`, `publishedAt`, `authorId`, `createdAt`, `updatedAt` |
| `leads` | Prospek masuk dari form / CTA | `id`, `name`, `whatsapp`, `email`, `source`, `notes`, `status` (`NEW`/`CONTACTED`/`WON`/`LOST`), `createdAt` |
| `site_settings` | Pengaturan global web (kontak WA, email, alamat, SEO default, banner) | `key` (PK), `value`, `updatedAt` |
| `invoices` | Header invoice klien | `id`, `invoiceNumber` (unique), `clientName`, `clientCompany`, `clientEmail`, `clientPhone`, `clientAddress`, `status` (`DRAFT`/`UNPAID`/`PAID`/`CANCELLED`), `issueDate`, `dueDate`, `subtotal`, `discount`, `taxRate`, `taxAmount`, `total`, `notes`, `createdById`, `createdAt`, `updatedAt` |
| `invoice_items` | Baris item invoice (bisa tarik dari `services`) | `id`, `invoiceId`, `serviceId` (nullable), `description`, `qty`, `unitPrice`, `amount` |

---

## 4. Roadmap Fase Eksekusi (Workline)

### Fase 0 — Bersih-bersih & Rapikan Repo *(Model: Helium)*
- Hapus file temp/sampah di root (`_analyze.js`, `_fix_*.js`, `_inspect.js`, `fix_ss.js`, `dev-*.log`, `src/data/blogData.ts.bak`).
- Perbarui `.gitignore` (kecualikan `*.db`, `*.log`, `.dev.vars`, `.env*`, `.open-next`, `.wrangler`).
- Satukan rute admin artikel yang dobel (pertahankan satu jalur utama `/admin/articles`, redirect `/admin/artikel` → `/admin/articles`).
- **Selesai jika:** struktur folder bersih, repo aman dari file temp/log.

### Fase 1 — Fondasi Cloudflare (`D1` + `OpenNext`) & Staging Live *(Model: Neon / Orchestrator)*
- Install & konfigurasi `wrangler`, `@opennextjs/cloudflare`, `drizzle-orm`, dan `drizzle-kit`.
- Buat `wrangler.jsonc` & database **Cloudflare D1** di akun Cloudflare `hakasagroup.consulting@gmail.com`.
- Ganti `bcrypt` + `next-auth` (atau sesuaikan auth ke edge-compatible Web Crypto session + RBAC).
- Sesuaikan `next.config.ts` agar kompatibel dengan OpenNext/Workers.
- Buat migrasi awal D1 + seed **Super Admin awal** & data **Layanan** dari `src/data/services.ts`.
- Ganti `/api/upload` agar siap ke **R2** (atau fallback aman sementara jika R2 belum diaktifkan).
- Deploy staging pertama ke **`*.workers.dev`**.
- **Selesai jika:** homepage, `/layanan`, `/artikel`, `/login`, dan `/admin` berjalan online di `*.workers.dev` dengan database D1 aktif.

### Fase 2 — CMS Layanan, Harga, Artikel SEO & Pengaturan Global *(Model: Helium)*
- Aktifkan **`/admin/layanan`** (CRUD penuh: tambah/edit/hapus layanan, atur harga, urutan, publish/draft).
- Hubungkan frontend (`/`, `/layanan`, `/layanan/[slug]`) agar menarik data **langsung dari D1** (update admin = langsung berubah di frontend).
- Rapikan CRUD **`/admin/articles`** (filter `isPublished = true` untuk publik, slug otomatis, meta SEO lengkap, `sitemap.ts` dinamis dari D1).
- Aktifkan **`/admin/pengaturan`** (nomor WA, email, alamat, sosial media, SEO global default).
- **Selesai jika:** semua teks layanan, harga, kontak, dan artikel bisa diubah 100% dari dashboard tanpa menyentuh kode.

### Fase 3 — Super Akun & Manajemen Tim (RBAC) *(Model: Neon/Helium)*
- Buat halaman **`/admin/users`** (khusus `SUPER_ADMIN`): tambah user, ganti role (`ADMIN` / `EDITOR`), reset password, nonaktifkan akun.
- Terapkan proteksi menu sidebar & guard server API sesuai role.
- Tambahkan halaman ganti password sendiri untuk setiap user.
- **Selesai jika:** akun `EDITOR` tidak bisa mengakses/mengubah harga, user, atau invoice; `SUPER_ADMIN` mengontrol penuh.

### Fase 4 — Modul Invoice Generator *(Model: Helium)*
- Buat **`/admin/invoices`** (list, filter status, cari klien/nomor invoice, tombol tandai Lunas).
- Buat form buat/edit invoice: nomor otomatis (`INV/HKG/YYYYMM/XXX`), pilih layanan langsung dari tabel `services` (harga otomatis terisi & tetap bisa disesuaikan), diskon, pajak opsional.
- Buat tampilan **print-ready PDF** (`/admin/invoices/[id]/print`) dengan kop HAKASA Group rapi (`window.print()` → Save as PDF).
- **Selesai jika:** admin bisa membuat, mengubah status, dan mencetak PDF invoice profesional dalam hitungan detik.

### Fase 5 — Polish Frontend, QA & Cutover Domain *(Model: Helium + Chrome DevTools)*
- Ganti seluruh placeholder (logo klien/partner, badge authority, `public/og-image.jpg`).
- Pasang **Cloudflare Turnstile** pada form leads publik.
- Audit responsivitas mobile, error console, SEO/Lighthouse via Chrome DevTools.
- **Cutover 1× jalan** setelah transfer domain selesai:
  1. Hubungkan `hakasagroup.com` & `www.hakasagroup.com` ke Worker produksi.
  2. Set SSL/TLS ke **Full (Strict)** & aktifkan Always Use HTTPS.
  3. Tambahkan redirect 301 (`/layanan/pendaftaran-merek` → `/layanan/daftar-merek`).
  4. Aktifkan **Email Routing** (`consulting@hakasagroup.com` → Gmail utama).
  5. Verifikasi akhir semua halaman, login, CMS, dan form di domain asli.

### Fase 6 (6A–6D) — Redesign Visual Profesional & Aset Gambar *(Model: Gemini Helium + `image-generator`)*
- Lihat blueprint lengkap di **[REDESIGN_WORKFLOW.md](./REDESIGN_WORKFLOW.md)** (hasil audit `easylegal.id`, palet Emerald/Amber HAKASA, kebijakan *zero gimmick*, rencana generasi gambar, dan breakdown Fase 6A–6D tanpa menghapus fitur D1/CMS/RBAC/Invoice).

### Fase 7 (7A–7E) — Konten SEO DJKI, Marquee Klien, E-Commerce & Form B2B *(Model: Gemini Helium/Neon)*
- Lihat SOP lengkap di **[CONTENT_UPGRADE_WORKFLOW.md](./CONTENT_UPGRADE_WORKFLOW.md)** (artikel kurasi resmi `dgip.go.id` + tanggal asli + kredit sumber, dual marquee logo klien `Shopee Mall` & `Merek`, update E-Commerce `Mulai dari Rp 5 Jutaan`, single source of truth harga, dan form penawaran B2B).

---

## 5. Checklist Go-Live (Definisi "Mantap & Selesai")
- [x] Website tampil cepat & bebas error console di desktop dan mobile (terverifikasi di staging `*.workers.dev`)
- [x] Semua harga & detail layanan dikelola dari `/admin/layanan`
- [x] Artikel draft tidak bocor ke publik; artikel live masuk `sitemap.xml`
- [x] Login aman dengan RBAC (`SUPER_ADMIN`, `ADMIN`, `EDITOR`) + ganti password sendiri (`/admin/akun`)
- [x] Modul invoice bisa buat nomor otomatis & cetak PDF rapi (`/admin/invoices`)
- [x] Tidak ada file `.db`, `.log`, atau secret yang ikut di repo GitHub
- [x] Redesign profesional Fase 6A–6D + aset gambar (`hero-hakasa.jpg`, `about-office.jpg`, `og-image.jpg`)
- [ ] Pasang production key **Cloudflare Turnstile** (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`)
- [ ] Ganti password default `SUPER_ADMIN` lewat `/admin/akun`
- [ ] Transfer domain `hakasagroup.com` selesai → hubungkan Custom Domain, SSL Full (Strict), & **Email Routing** (`consulting@hakasagroup.com`)
