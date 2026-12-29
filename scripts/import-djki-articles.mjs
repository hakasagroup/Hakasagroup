import fs from "node:fs";
import path from "node:path";

function sqlStr(val) {
  if (val === null || val === undefined) return "NULL";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function creditBox({ sourceUrl, dateText, originalTitle }) {
  return `
<div style="margin-top:2rem;padding:1.25rem;border-radius:0.75rem;border:1px solid #cbd5e1;background:#f8fafc;font-size:0.875rem;line-height:1.6;color:#334155;">
  <p style="margin:0 0 0.25rem 0;font-weight:700;color:#064e3b;">Sumber &amp; Kredit Resmi</p>
  <p style="margin:0;">Berita ini dirangkum dan diadaptasi untuk tujuan edukasi oleh Tim HAKASA Group dari sumber resmi <strong>Direktorat Jenderal Kekayaan Intelektual (DJKI) Kementerian Hukum RI</strong> (dipublikasikan ${dateText}):<br/>
  <a href="${sourceUrl}" target="_blank" rel="noopener noreferrer nofollow">${originalTitle} — dgip.go.id</a></p>
</div>`.trim();
}

function ctaBox({ text, href, label }) {
  return `
<div style="margin-top:1.75rem;padding:1.25rem;border-radius:0.75rem;border:1px solid #a7f3d0;background:#ecfdf5;font-size:0.95rem;color:#064e3b;">
  <p style="margin:0;">${text} <a href="${href}">${label} →</a></p>
</div>`.trim();
}

const CATEGORIES = [
  { id: "cat-liputan-humas-djki", name: "Liputan Humas DJKI", slug: "liputan-humas-djki" },
  { id: "cat-agenda-ki", name: "Agenda KI", slug: "agenda-ki" },
  { id: "cat-ki-komunal", name: "KI Komunal", slug: "ki-komunal" },
];

const ARTICLES = [
  // ===================== 1. LIPUTAN HUMAS DJKI (5) =====================
  {
    id: "art-djki-humas-01",
    categoryId: "cat-liputan-humas-djki",
    category: "Liputan Humas DJKI",
    dateIso: "2026-12-29T09:00:00+07:00",
    dateText: "Selasa, 29 Desember 2026",
    slug: "djki-ingatkan-menonton-konser-dan-film-bukan-bebas-merekam-menyiarkan-ulang",
    title: "DJKI Ingatkan: Menonton Konser dan Film Bukan Berarti Bebas Merekam dan Menyiarkan Ulang",
    metaTitle: "Aturan Hak Cipta: Larangan Rekam & Live Konser | DJKI",
    metaDesc: "DJKI menegaskan tiket konser dan bioskop hanya memberi hak menonton, bukan merekam atau menyiarkan ulang sesuai UU Hak Cipta No. 28/2014.",
    keywords: "hak cipta konser, UU Hak Cipta 28 2014, larangan merekam film bioskop, live streaming konser, DJKI",
    excerpt: "Pembelian tiket konser atau bioskop hanya memberi hak menikmati tayangan, bukan merekam, menggandakan, atau menyiarkan ulang ke publik.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/djki-ingatkan-masyarakat-menonton-konser-dan-film-bukan-berarti-bebas-merekam-dan-menyiarkan-ulang?kategori=liputan-humas",
    body: `
<h2>Batas Hak Penonton Menurut UU Hak Cipta</h2>
<p>Direktorat Jenderal Kekayaan Intelektual (DJKI) kembali mengingatkan masyarakat untuk menghormati hak cipta dan hak terkait di tengah maraknya kebiasaan <em>live streaming</em> konser musik serta perekaman film dokumenter konser di bioskop untuk diunggah ke media sosial.</p>
<p>Dalam keterangan di Gedung DJKI, Jakarta, pada Selasa, 29 Desember 2026, Direktur Jenderal Kekayaan Intelektual <strong>Hermansyah Siregar</strong> menegaskan bahwa berdasarkan <strong>UU Nomor 28 Tahun 2014 tentang Hak Cipta</strong>, pencipta, pemegang hak cipta, dan pemilik hak terkait memegang hak eksklusif atas karya maupun pertunjukan mereka. Pembelian tiket konser atau bioskop hanya memberikan hak untuk menikmati acara, bukan izin untuk merekam, menggandakan, atau menyiarkannya ulang ke publik.</p>

<h2>Risiko Pelanggaran di Media Sosial</h2>
<ul>
  <li>Risiko pelanggaran meningkat ketika siaran langsung mencakup sebagian besar atau seluruh pertunjukan.</li>
  <li>Pelanggaran semakin serius bila rekaman dimonetisasi melalui iklan, <em>virtual gifts</em>, atau bentuk keuntungan lainnya.</li>
  <li>Pemakaian akun pribadi, pencantuman nama artis, atau ketiadaan keuntungan finansial langsung tidak otomatis menjadikan perekaman publik diperbolehkan.</li>
</ul>

<h2>Imbauan untuk Penonton dan Penyelenggara</h2>
<p>Direktur Hak Cipta dan Desain Industri <strong>Agung Damarsasongko</strong> menjelaskan bahwa dokumentasi pribadi berbeda dengan penyebarluasan ke publik. Masyarakat diimbau mematuhi aturan promotor maupun pengelola bioskop serta memanfaatkan konten resmi dari pemegang hak. DJKI juga mendorong penyelenggara konser, pengelola bioskop, dan platform digital memperkuat edukasi, pengawasan, serta mekanisme penanganan konten yang melanggar hak cipta.</p>
${ctaBox({ text: "Ingin karya musik, video, desain, atau konten digital bisnis Anda terlindungi secara hukum?", href: "/layanan/daftar-hak-cipta", label: "Cek layanan Pendaftaran Hak Cipta HAKASA" })}
`.trim(),
  },
  {
    id: "art-djki-humas-02",
    categoryId: "cat-liputan-humas-djki",
    category: "Liputan Humas DJKI",
    dateIso: "2026-12-29T08:00:00+07:00",
    dateText: "Selasa, 29 Desember 2026",
    slug: "djki-siapkan-strategi-2027-fokus-komersialisasi-kekayaan-intelektual",
    title: "DJKI Siapkan Strategi 2027, Fokus Komersialisasi Kekayaan Intelektual",
    metaTitle: "Strategi DJKI 2027: Fokus Komersialisasi KI",
    metaDesc: "DJKI menetapkan komersialisasi kekayaan intelektual sebagai prioritas 2027, penguatan Sentra KI, Indikasi Geografis, dan digitalisasi 2,1 juta dokumen.",
    keywords: "strategi DJKI 2027, komersialisasi kekayaan intelektual, komersialisasi paten, sentra KI, digitalisasi DJKI",
    excerpt: "DJKI memfokuskan strategi kerja 2027 pada komersialisasi paten, penguatan Sentra KI daerah, IG/KIK, serta pengembangan metadata berbasis cloud dan AI.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/djki-siapkan-strategi-2027-fokus-komersialisasi-kekayaan-intelektual?kategori=liputan-humas",
    body: `
<h2>Prioritas Utama DJKI Tahun 2027</h2>
<p>Dalam rapat penyusunan kalender kerja di Gedung DJKI, Jakarta, pada 29 Desember 2026, DJKI menetapkan <strong>komersialisasi kekayaan intelektual (KI)</strong> sebagai fokus utama strategi 2027. Langkah ini ditujukan agar hasil riset, inovasi, dan karya kreatif tidak berhenti sebagai arsip sertifikat, melainkan benar-benar memberikan manfaat ekonomi.</p>

<h2>Mendorong Komersialisasi Paten dan Sentra KI</h2>
<ul>
  <li>Dirjen KI <strong>Hermansyah Siregar</strong> menyoroti tingkat komersialisasi paten di Indonesia yang masih berada di kisaran <strong>3–5%</strong>.</li>
  <li>Forum bisnis paten didorong menjadi agenda rutin untuk mempertemukan peneliti, perguruan tinggi, dan pelaku industri.</li>
  <li>Optimalisasi <strong>Sentra KI</strong> — khususnya di fakultas teknik dan lembaga penelitian — serta perluasan kolaborasi bersama Kantor Wilayah (Kanwil) dan koordinator pendidikan tinggi di luar Jakarta, termasuk wacana insentif bagi sentra berkinerja baik.</li>
</ul>

<h2>Indikasi Geografis dan Transformasi Digital</h2>
<p>Selain paten, DJKI memprioritaskan pelindungan <strong>Indikasi Geografis (IG)</strong> dan <strong>Kekayaan Intelektual Komunal (KIK)</strong> berbasis potensi sumber daya alam, keanekaragaman hayati, dan budaya daerah melalui penyederhanaan proses dan penguatan regulasi.</p>
<p>Dari sisi infrastruktur, Sekretaris DJKI <strong>Tessa Harumdila</strong> melaporkan digitalisasi sekitar <strong>2,1 juta dokumen</strong> telah rampung. Pada 2027, DJKI merencanakan pengembangan metadata untuk mendukung pemanfaatan kecerdasan artifisial (AI) serta penyimpanan data berbasis <em>cloud</em>.</p>
${ctaBox({ text: "Siap mengkomersialisasi brand dan karya bisnis Anda dengan perlindungan resmi?", href: "/layanan/daftar-merek", label: "Mulai Pendaftaran Merek di HAKASA" })}
`.trim(),
  },
  {
    id: "art-djki-humas-03",
    categoryId: "cat-liputan-humas-djki",
    category: "Liputan Humas DJKI",
    dateIso: "2026-12-28T10:00:00+07:00",
    dateText: "Senin, 28 Desember 2026",
    slug: "dirjen-ki-tekankan-sinergi-dan-kolaborasi-apel-pagi-kementerian-hukum",
    title: "Dirjen KI Tekankan Sinergi dan Kolaborasi dalam Apel Pagi Kementerian Hukum",
    metaTitle: "Sinergi & Kolaborasi Layanan KI Kemenkum 2027",
    metaDesc: "Dirjen KI Hermansyah Siregar menekankan sinergi lintas unit Kemenkum dalam penyusunan regulasi hak cipta, merek, IG, dan desain industri.",
    keywords: "Dirjen KI, Hermansyah Siregar, Kementerian Hukum, sinergi DJKI, regulasi kekayaan intelektual",
    excerpt: "Memasuki 2027, Dirjen KI menekankan pentingnya kolaborasi internal dan komunikasi proaktif 360 derajat untuk memperkuat layanan KI nasional.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/dirjen-ki-tekankan-sinergi-dan-kolaborasi-dalam-apel-pagi-kementerian-hukum?kategori=liputan-humas",
    body: `
<h2>Apresiasi Kinerja 2026 dan Kesiapan 2027</h2>
<p>Direktur Jenderal Kekayaan Intelektual <strong>Hermansyah Siregar</strong> memimpin apel pagi Kementerian Hukum RI di Jakarta pada Senin, 28 Desember 2026. Dalam amanatnya, ia mengapresiasi capaian kinerja seluruh jajaran sepanjang 2026 dan mengajak pegawai menyongsong tahun 2027 dengan semangat baru.</p>

<h2>Penguatan Regulasi dan Sinergi Lintas Unit</h2>
<p>Hermansyah menyampaikan apresiasi kepada pimpinan tinggi pratama dan unit kerja di lingkungan Kemenkum — termasuk Setjen, Itjen, BPHN, Ditjen PP, BPSDM, dan BSK — atas dukungan dalam penyusunan regulasi <strong>hak cipta, merek, indikasi geografis, desain industri</strong>, serta penguatan kapasitas SDM.</p>
<ul>
  <li>Capaian layanan publik tidak dapat berdiri sendiri, melainkan hasil sinergi internal dan koordinasi lintas kementerian/lembaga.</li>
  <li>Pegawai diajak membangun komunikasi proaktif <strong>"360 derajat"</strong> ke samping, bawah, dan atas.</li>
  <li>Menjelang libur akhir tahun, jajaran juga diingatkan menjaga keselamatan perjalanan serta memastikan instalasi listrik, saluran air, dan penguncian ruangan kantor dalam kondisi aman.</li>
</ul>
${ctaBox({ text: "Butuh pendampingan profesional untuk pengurusan merek dan HKI bisnis Anda?", href: "/layanan", label: "Lihat katalog layanan HAKASA Group" })}
`.trim(),
  },
  {
    id: "art-djki-humas-04",
    categoryId: "cat-liputan-humas-djki",
    category: "Liputan Humas DJKI",
    dateIso: "2026-12-28T09:00:00+07:00",
    dateText: "Senin, 28 Desember 2026",
    slug: "djki-musnahkan-500-berkas-perkuat-tata-kelola-arsip",
    title: "DJKI Musnahkan 500 Berkas, Perkuat Tata Kelola Arsip",
    metaTitle: "DJKI Musnahkan 500 Berkas demi Tata Kelola Arsip Digital",
    metaDesc: "DJKI memusnahkan 500 berkas fasilitatif habis masa retensi atas persetujuan ANRI sebagai bagian transformasi menuju arsip digital 2027.",
    keywords: "tata kelola arsip DJKI, arsip digital 2027, pemusnahan berkas Kemenkum, ANRI",
    excerpt: "Pemusnahan 500 berkas fasilitatif sesuai prosedur kearsipan ANRI menjadi pijakan DJKI menuju efisiensi dan transformasi arsip digital pada 2027.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/djki-musnahkan-500-berkas-perkuat-tata-kelola-arsip?kategori=liputan-humas",
    body: `
<h2>Menuju Pengelolaan Arsip Tertib dan Akuntabel</h2>
<p>Pada 28 Desember 2026 di Graha Pengayoman, Jakarta, DJKI melaksanakan pemusnahan <strong>500 berkas arsip fasilitatif</strong> yang telah habis masa retensinya. Langkah ini bertujuan menjaga tata kelola arsip yang tertib, efisien, dan akuntabel.</p>
<p>Sekretaris DJKI <strong>Tessa Harumdila</strong> menegaskan bahwa pemusnahan arsip dilakukan sesuai prosedur kearsipan untuk mengoptimalkan ruang penyimpanan sekaligus meningkatkan efektivitas pengelolaan dokumen.</p>

<h2>Rincian Penyusutan dan Persetujuan ANRI</h2>
<p>Kepala Biro Umum <strong>Purwandani Harum Pinilihan</strong> mendorong pemetaan arsip di setiap unit kerja sebagai fondasi transformasi menuju arsip digital pada 2027. Kabag Rumah Tangga dan Tata Usaha Biro Umum <strong>Danu Aji Baskoro</strong> menambahkan bahwa seluruh proses telah melewati seleksi, penilaian Tim Penilai Arsip, serta persetujuan <strong>ANRI</strong> dengan total penyusutan meliputi:</p>
<ul>
  <li><strong>1.848 berkas</strong> Biro Umum (1994–2014).</li>
  <li><strong>1.132 berkas</strong> Teknologi Informasi (2014–2016).</li>
  <li><strong>500 berkas</strong> fasilitatif DJKI (2011–2020).</li>
</ul>
<p>Kegiatan ditutup dengan penandatanganan berita acara oleh para saksi dan pencacahan dokumen secara simbolis.</p>
${ctaBox({ text: "Pastikan dokumen pendaftaran merek dan perubahan data bisnis Anda selalu rapi dan mutakhir.", href: "/layanan/perubahan-data-merek", label: "Cek layanan Perubahan Data Merek" })}
`.trim(),
  },
  {
    id: "art-djki-humas-05",
    categoryId: "cat-liputan-humas-djki",
    category: "Liputan Humas DJKI",
    dateIso: "2026-12-28T08:00:00+07:00",
    dateText: "Senin, 28 Desember 2026",
    slug: "kolaborasi-djki-dan-attec-kembangkan-indonesia-heritage-brand",
    title: "Kolaborasi DJKI dan ATTEC Kembangkan Indonesia Heritage Brand",
    metaTitle: "DJKI & ATTEC Kembangkan Indonesia Heritage Brand",
    metaDesc: "DJKI dan ATTEC menjajaki Indonesia Heritage Brand melalui data PDKI bagi merek lokal berusia 25–50+ tahun agar siap menembus pasar global.",
    keywords: "Indonesia Heritage Brand, ATTEC, DJKI, PDKI merek, pendaftaran merek lokal, perpanjangan merek",
    excerpt: "Kolaborasi DJKI dan ATTEC menyiapkan kurasi merek lokal bersejarah melalui PDKI serta menekankan pentingnya menjaga status pelindungan aktif 10 tahun.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/kolaborasi-djki-dan-attec-kembangkan-indonesia-heritage-brand?kategori=liputan-humas",
    body: `
<h2>Mengangkat Merek Lokal Bersejarah ke Panggung Dunia</h2>
<p>Pada Senin, 28 Desember 2026, Dirjen KI <strong>Hermansyah Siregar</strong> menerima audiensi Ketua Umum <em>Asian Trade, Tourism, and Economics Council</em> (ATTEC) <strong>Budihardjo Iduansjah</strong> di Gedung DJKI, Jakarta, guna menjajaki pengembangan gerakan <strong>Indonesia Heritage Brand</strong>.</p>
<p>Inisiatif ini sebelumnya telah diperkenalkan pada ajang <em>China International Import Expo</em> (CIIE) di Shanghai pada 5–10 November 2026 dan terbukti meningkatkan minat pembeli internasional ketika mengetahui rekam jejak panjang sebuah merek lokal.</p>

<h2>Kategori Usia Merek dan Dukungan Data PDKI</h2>
<ul>
  <li><strong>Kategori Silver:</strong> merek berusia 25–50 tahun.</li>
  <li><strong>Kategori Gold:</strong> merek berusia lebih dari 50 tahun.</li>
  <li>Mencakup sektor pangan dan nonpangan seperti makanan, minuman, fesyen, hingga alas kaki.</li>
</ul>
<p>DJKI siap mendukung penyediaan data merek terdaftar melalui <strong>Pangkalan Data Kekayaan Intelektual (PDKI)</strong> untuk kebutuhan kurasi. Dirjen KI juga menekankan bahwa setiap merek yang dipromosikan wajib berada dalam <strong>masa pelindungan aktif (10 tahun dan dapat diperpanjang)</strong> agar terhindar dari risiko sengketa.</p>
${ctaBox({ text: "Jangan sampai merek usaha yang sudah lama dibangun habis masa berlakunya.", href: "/layanan/perpanjangan-merek", label: "Cek layanan Perpanjangan Merek" })}
`.trim(),
  },

  // ===================== 2. AGENDA KI (5) =====================
  {
    id: "art-djki-agenda-01",
    categoryId: "cat-agenda-ki",
    category: "Agenda KI",
    dateIso: "2026-12-15T10:00:00+07:00",
    dateText: "Selasa, 15 Desember 2026",
    slug: "dua-permohonan-banding-paten-diterima-dalam-sidang-terbuka",
    title: "Dua Permohonan Banding Paten Diterima dalam Sidang Terbuka",
    metaTitle: "KBP Terima Dua Permohonan Banding Paten di DJKI",
    metaDesc: "Komisi Banding Paten RI menerima dua banding paten (Dr. Raditya Permana & Hemanext Inc.) dalam sidang terbuka di Gedung DJKI Jakarta.",
    keywords: "Komisi Banding Paten, sidang terbuka KBP, UU Paten 13 2016, banding paten DJKI",
    excerpt: "Komisi Banding Paten (KBP) RI mengabulkan dua permohonan banding paten terkait pasta ikan lele dan metode penyimpanan darah anaerob di Jakarta.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/dua-permohonan-banding-paten-diterima-dalam-sidang-terbuka?kategori=agenda-ki",
    body: `
<h2>Putusan Sidang Terbuka Komisi Banding Paten</h2>
<p>Komisi Banding Paten (KBP) RI menggelar sidang terbuka pada <strong>15 Desember 2026</strong> di Gedung DJKI, Jakarta, dan memutuskan menerima dua permohonan banding paten yang diajukan oleh <strong>Dr. Raditya Permana</strong> dan <strong>Hemanext Inc.</strong></p>

<h2>Rincian Dua Perkara yang Dikabulkan</h2>
<ul>
  <li><strong>Banding Paten Sederhana (48/KBP/XII/2025):</strong> Majelis yang diketuai Erlina Susilawati menerima Klaim 1 permohonan banding (diajukan 24 Desember 2025) atas penolakan Paten Sederhana <code>S00202110305</code> berjudul <em>Proses Pembuatan Pasta Ikan Lele Berbahan Dasar Limbah Tulang dan Kepala Ikan Lele</em>, karena memenuhi tenggat Pasal 68 ayat (1) UU Nomor 13 Tahun 2016 tentang Paten.</li>
  <li><strong>Banding Koreksi Klaim (14/KBP/IV/2026):</strong> Majelis yang dipimpin Amarila Malik menerima koreksi Klaim 14 Paten <code>IDP000103522</code> berjudul <em>Metode Menonaktifkan Patogen dan Penyimpanan Darah Anaerob</em> milik Hemanext Inc., karena hanya memperbaiki ketidakkonsistenan terjemahan tanpa memperluas lingkup invensi sesuai Pasal 69 ayat (4) dan (5) UU Paten.</li>
</ul>
<p>Majelis Banding meminta Menteri Hukum RI mencatat dan mengumumkan kedua putusan tersebut melalui media elektronik dan/atau nonelektronik.</p>
${ctaBox({ text: "Mengalami penolakan merek di DJKI? Jangan menyerah sebelum mempelajari opsi banding.", href: "/layanan/banding-merek", label: "Konsultasi Banding Merek" })}
`.trim(),
  },
  {
    id: "art-djki-agenda-02",
    categoryId: "cat-agenda-ki",
    category: "Agenda KI",
    dateIso: "2026-12-14T10:00:00+07:00",
    dateText: "Senin, 14 Desember 2026",
    slug: "djki-gratiskan-biaya-permohonan-rekomendasi-penutupan-situs-pelanggar-ki",
    title: "DJKI Gratiskan Biaya Permohonan Rekomendasi Penutupan Situs Pelanggar KI",
    metaTitle: "DJKI Gratiskan Biaya Penutupan Situs Pelanggar KI (Rp0)",
    metaDesc: "Sesuai Permenkum No. 26/2026 Pasal 40, biaya PNBP permohonan rekomendasi penutupan situs pelanggar KI kini Rp0 melalui pengaduan.dgip.go.id.",
    keywords: "penutupan situs pelanggar KI, Permenkum 26 2026, PNBP Rp0 DJKI, pengaduan dgip, pelanggaran merek online",
    excerpt: "Biaya PNBP rekomendasi penutupan situs pelanggar kekayaan intelektual turun dari Rp100.000 menjadi Rp0 berdasarkan Permenkum Nomor 26 Tahun 2026.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/djki-gratiskan-biaya-permohonan-rekomendasi-penutupan-situs-pelanggar-ki?kategori=agenda-ki",
    body: `
<h2>Tarif PNBP Rp0 untuk Pemilik Merek dan Karya</h2>
<p>Kabar baik bagi pemilik brand dan kreator: pada Senin, 14 Desember 2026, Dirjen KI <strong>Hermansyah Siregar</strong> mengumumkan bahwa DJKI menetapkan tarif PNBP <strong>Rp0</strong> (sebelumnya Rp100.000 per situs) untuk layanan permohonan rekomendasi penutupan situs yang diduga melanggar kekayaan intelektual.</p>
<p>Kebijakan ini diatur dalam <strong>Peraturan Menteri Hukum Nomor 26 Tahun 2026</strong> tentang Pengenaan PNBP di Bidang KI, khususnya <strong>Pasal 40</strong>, bagi badan hukum maupun badan usaha.</p>

<h2>Syarat dan Alur Pengajuan Daring</h2>
<p>Permohonan diajukan secara online melalui portal <code>pengaduan.dgip.go.id</code> dengan melampirkan:</p>
<ul>
  <li>Surat permohonan resmi dan identitas badan hukum/badan usaha.</li>
  <li>Bukti kepemilikan hak KI (sertifikat merek, hak cipta, dll.).</li>
  <li>Bukti pelanggaran pada sistem elektronik.</li>
  <li>Surat kuasa (apabila dikuasakan) dan surat pernyataan kebenaran data.</li>
</ul>
<p>Setelah verifikasi administratif, DJKI menggelar rapat verifikasi substansi bersama ahli, Kementerian Komunikasi dan Digital (Komdigi), penyelenggara sistem elektronik (PSE), serta asosiasi industri. Apabila layak ditutup, rekomendasi diteruskan ke Komdigi dengan tembusan kepada pelapor.</p>
${ctaBox({ text: "Syarat utama menindak situs pembajak adalah bukti kepemilikan merek resmi.", href: "/layanan/daftar-merek", label: "Daftarkan Merek Anda Sekarang" })}
`.trim(),
  },
  {
    id: "art-djki-agenda-03",
    categoryId: "cat-agenda-ki",
    category: "Agenda KI",
    dateIso: "2026-12-10T10:00:00+07:00",
    dateText: "Kamis, 10 Desember 2026",
    slug: "djki-perkuat-peran-kanwil-dalam-pelayanan-kekayaan-intelektual",
    title: "DJKI Perkuat Peran Kanwil dalam Pelayanan Kekayaan Intelektual",
    metaTitle: "DJKI Siapkan 17 Rencana Aksi Penguatan Kanwil 2027",
    metaDesc: "DJKI memaparkan 17 rencana aksi 2027 untuk memperkuat Kanwil, cyber patrol pelanggaran KI, merek kolektif, dan layanan hak cipta di daerah.",
    keywords: "Kanwil Kemenkum KI, cyber patrol DJKI, merek kolektif, rencana aksi DJKI 2027",
    excerpt: "Melalui 17 rencana aksi 2027, DJKI memperkuat peran Kanwil daerah mulai dari edukasi, mediasi sengketa, merek kolektif, hingga uji coba patroli siber.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/djki-perkuat-peran-kanwil-dalam-pelayanan-kekayaan-intelektual?kategori=agenda-ki",
    body: `
<h2>17 Rencana Aksi 2027 untuk Layanan Daerah</h2>
<p>Dalam Rapat Koordinasi Pengendalian Kinerja Semester II Kemenkum Tahun 2026 di Hotel JS Luwansa, Jakarta, pada Kamis, 10 Desember 2026, DJKI membahas penguatan peran <strong>Kantor Wilayah (Kanwil)</strong> di seluruh Indonesia.</p>
<p>Sekretaris DJKI <strong>Tessa Harumdila</strong> memaparkan <strong>17 rencana aksi 2027</strong> bagi Kanwil, didukung anggaran, sarana operasional, penguatan sentra KI daerah, dan sosialisasi spesifik per rezim KI.</p>

<h2>Fokus Penegakan Hukum hingga Patroli Siber</h2>
<ul>
  <li>Plt. Direktur Penegakan Hukum KI <strong>Pipit Rismanto</strong> menekankan kesiapan mediator untuk penyelesaian sengketa pra-penegakan hukum, kesiapan menghadapi isu AI, serta uji coba <em>dashboard</em> patroli siber (<em>cyber patrol</em>).</li>
  <li>Direktur Merek dan IG <strong>Fajar Sulaeman Taman</strong> mendorong pemanfaatan merek kolektif pascapendaftaran dan pendampingan potensi IG daerah.</li>
  <li>Direktur TI <strong>Chusni Thamrin</strong> menyiapkan sistem guna mendukung kemungkinan pendelegasian verifikasi hak cipta ke Kanwil.</li>
  <li>Direktur Kerja Sama, Pemberdayaan, dan Edukasi <strong>Yasmon</strong> menekankan pengukuran maturitas pengelolaan KI agar program 2027 berjalan sejak Januari.</li>
</ul>
${ctaBox({ text: "Ada merek pihak lain yang menyerupai brand Anda? Segera ajukan keberatan resmi.", href: "/layanan/oposisi-merek", label: "Cek layanan Oposisi Merek" })}
`.trim(),
  },
  {
    id: "art-djki-agenda-04",
    categoryId: "cat-agenda-ki",
    category: "Agenda KI",
    dateIso: "2026-12-10T09:00:00+07:00",
    dateText: "Kamis, 10 Desember 2026",
    slug: "sidang-terbuka-kbp-terima-banding-paten-qualcomm-incorporated",
    title: "Sidang Terbuka KBP Terima Banding Paten Qualcomm Incorporated",
    metaTitle: "KBP Kabulkan Banding Paten Qualcomm Incorporated",
    metaDesc: "Komisi Banding Paten menerima banding Qualcomm Incorporated atas 56 klaim paten pengenkodean informasi berdasarkan UU Paten No. 13/2016.",
    keywords: "Qualcomm Incorporated, Komisi Banding Paten, paten P00201905517, sidang terbuka KBP DJKI",
    excerpt: "Majelis Komisi Banding Paten RI menerima permohonan banding Qualcomm Incorporated dan menilai Klaim 1–56 memenuhi syarat kebaruan serta kejelasan.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/sidang-terbuka-kbp-terima-banding-paten-qualcomm-incorporated?kategori=agenda-ki",
    body: `
<h2>Latar Belakang Banding Qualcomm</h2>
<p>Komisi Banding Paten (KBP) RI menggelar sidang terbuka yang dipimpin <strong>M. Adril Husni</strong> di Gedung DJKI, Jakarta, dan memutuskan menerima permohonan banding yang diajukan <strong>Qualcomm Incorporated</strong>.</p>
<p>Banding bernomor registrasi <code>47/KBP/X/2024</code> tersebut diajukan atas penolakan permohonan paten Nomor <code>P00201905517</code> berjudul <em>Pembocoran dan Pengulangan untuk Pengenkodean Informasi</em> (permohonan awal diajukan 2 Juli 2019).</p>

<h2>Pertimbangan Hukum Majelis Banding</h2>
<p>Sebelumnya, pemeriksa menilai sejumlah klaim (15–23, 28, 43–51, dan 56 dari total 56 klaim amandemen) belum memenuhi unsur kejelasan klaim berdasarkan Pasal 1 ayat (2) dan Pasal 25 ayat (4) UU Paten.</p>
<p>Setelah menelaah dokumen banding dan pembanding, Majelis Banding yang beranggotakan Rifto Andriawan Indrasanto, Bambang Widiyatmoko, Warjito, dan Markoni menilai <strong>Klaim 1–56</strong> telah memenuhi kebaruan, langkah inventif, keterterapan industri, serta syarat kejelasan sesuai Pasal 3 ayat (1), 5, 7, 8, dan 25 ayat (3)–(4) <strong>UU Nomor 13 Tahun 2016 tentang Paten</strong>.</p>
${ctaBox({ text: "Punya inovasi atau brand yang perlu ditangani saat usulan penolakan DJKI?", href: "/layanan/sanggahan-merek", label: "Konsultasi Sanggahan Merek" })}
`.trim(),
  },
  {
    id: "art-djki-agenda-05",
    categoryId: "cat-agenda-ki",
    category: "Agenda KI",
    dateIso: "2026-12-09T10:00:00+07:00",
    dateText: "Rabu, 9 Desember 2026",
    slug: "hut-dwp-ke-27-kemenkum-perkuat-peran-perempuan-dan-keluarga",
    title: "HUT DWP ke-27, Kemenkum Perkuat Peran Perempuan dan Keluarga",
    metaTitle: "HUT DWP ke-27 Kemenkum: Literasi Hukum & KI",
    metaDesc: "Peringatan HUT ke-27 DWP Kemenkum dihadiri 400+ peserta dengan fokus literasi hukum, etika digital, parenting era AI, dan edukasi KI bagi siswa.",
    keywords: "HUT DWP 27 Kemenkum, literasi kekayaan intelektual, etika digital pelajar, smart parenting AI",
    excerpt: "Lebih dari 400 peserta menghadiri HUT ke-27 DWP Kemenkum yang menekankan penguatan keluarga, literasi hukum digital, hingga edukasi pelindungan KI.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/hut-dwp-ke-27-kemenkum-perkuat-peran-perempuan-dan-keluarga?kategori=agenda-ki",
    body: `
<h2>Puncak Peringatan HUT ke-27 DWP Kemenkum</h2>
<p>Kementerian Hukum RI menyelenggarakan puncak peringatan HUT ke-27 Dharma Wanita Persatuan (DWP) di Graha Pengayoman, Jakarta, pada <strong>9 Desember 2026</strong>, yang diikuti lebih dari <strong>400 peserta</strong> secara luring dan daring.</p>
<p>Menteri Hukum RI <strong>Supratman Andi Agtas</strong> membuka kegiatan dengan menegaskan peran penting keluarga dalam membangun integritas, kejujuran, profesionalisme ASN, serta kemandirian ekonomi keluarga.</p>

<h2>Program Utama dan Edukasi KI bagi Generasi Muda</h2>
<p>Ketua DWP Kemenkum <strong>Ully Nico Afinta</strong> menyampaikan bahwa organisasi beranggotakan hampir 6.000 orang tersebut menjalankan 7 program utama menuju Indonesia Emas 2045: DWP Mengajar, Peduli, Sehat, Cerdas Literasi, Berdaya, Kreatif, dan Hijau.</p>
<ul>
  <li>Program <strong>DWP Mengajar</strong> di SMKN 30 Jakarta Selatan (8 Desember 2026) menjangkau ~212 siswa kelas X dengan materi literasi hukum, pencegahan <em>cyberbullying</em>, etika digital, serta penjajakan pelindungan KI bagi karya siswa.</li>
  <li>Sesi <em>talk show</em> bertajuk <em>Smart Parenting: Mendidik Anak di Era Artificial Intelligence</em> bersama Dr. Tasya Safiranita, S.H., M.H.</li>
  <li>Rangkaian lainnya meliputi <em>workshop</em> kreatif, bazar, pemeriksaan kesehatan ringan, serta olahraga dan refleksi akhir tahun.</li>
</ul>
${ctaBox({ text: "Karya kreatif UMKM dan pelajar layak dicatatkan sejak dini agar aman dari peniruan.", href: "/layanan/daftar-hak-cipta", label: "Pelajari Pendaftaran Hak Cipta" })}
`.trim(),
  },

  // ===================== 3. KI KOMUNAL (5) =====================
  {
    id: "art-djki-kik-01",
    categoryId: "cat-ki-komunal",
    category: "KI Komunal",
    dateIso: "2026-12-26T10:00:00+07:00",
    dateText: "Sabtu, 26 Desember 2026",
    slug: "lukisan-batuan-jejak-tradisi-pelindungan-indikasi-geografis",
    title: "Lukisan Batuan, Jejak Tradisi yang Kini Mendapat Pelindungan Indikasi Geografis",
    metaTitle: "Lukisan Batuan Bali Resmi Terdaftar Indikasi Geografis",
    metaDesc: "Seni Lukisan Batuan Gianyar Bali resmi terlindungi Indikasi Geografis E-IG.16.2024.000041 sekaligus menjaga mutu dan warisan tradisi sejak 1022 M.",
    keywords: "Lukisan Batuan Bali, Indikasi Geografis, E-IG.16.2024.000041, KI Komunal Bali, DJKI",
    excerpt: "Seni Lukisan Batuan asal Gianyar, Bali, yang berakar sejak 1022 M resmi memperoleh sertifikat Indikasi Geografis guna menjaga keaslian dan mutu tradisi.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/lukisan-batuan-jejak-tradisi-yang-kini-mendapat-pelindungan-indikasi-geografis?kategori=ki-komunal",
    body: `
<h2>Jejak Sejarah Seni Lukisan Batuan Gianyar</h2>
<p>Seni <strong>Lukisan Batuan</strong> dari Desa Batuan, Kecamatan Sukawati, Kabupaten Gianyar, Bali, memiliki akar sejarah sejak Prasasti Baturan tahun Caka 944 (1022 M) yang menyebut istilah <em>Citrakara</em>. Gaya seni ini mendunia sejak 1930-an melalui interaksi dengan peneliti dan seniman internasional.</p>
<p>Ketua MPIG Lukisan Batuan <strong>I Wayan Diana</strong> menjelaskan ciri khasnya terletak pada nuansa hitam-putih dan teknik <em>memedeg</em> (mengisi bidang kanvas secara detail) melalui tahapan tradisional <em>nyeket, ngorten, nyawi, nyigar, ngucek, manyunin</em>, hingga <em>ngidupin/nyenter</em>. Karena tingkat ketelitiannya, satu seniman rata-rata hanya menyelesaikan 4–5 karya ukuran 70×90 cm per periode pengerjaan.</p>

<h2>Resmi Terdaftar sebagai Indikasi Geografis</h2>
<ul>
  <li>Permohonan IG diajukan pada 21 Agustus 2024 dan terdaftar resmi pada <strong>27 Mei 2025</strong> dengan nomor <code>E-IG.16.2024.000041</code>.</li>
  <li>Sertifikat diserahkan oleh Kanwil Kemenkum Bali kepada Pemkab Gianyar pada 22 Januari 2026.</li>
  <li>Regenerasi dijaga melalui perkumpulan Baturulangun (sejak 2012) dan kurikulum pengembangan diri SD setempat sejak 2015.</li>
</ul>
<p>Dirjen KI <strong>Hermansyah Siregar</strong> pada Sabtu, 26 Desember 2026 menegaskan pelindungan IG harus diikuti pengawasan mutu dan standar deskripsi, sementara karya individual tiap seniman tetap berpotensi dilindungi hak cipta.</p>
${ctaBox({ text: "Lindungi karya seni rupa, lukisan, atau desain orisinal Anda dengan sertifikat resmi.", href: "/layanan/daftar-hak-cipta", label: "Daftar Hak Cipta Karya Seni" })}
`.trim(),
  },
  {
    id: "art-djki-kik-02",
    categoryId: "cat-ki-komunal",
    category: "KI Komunal",
    dateIso: "2026-11-14T10:00:00+07:00",
    dateText: "Sabtu, 14 November 2026",
    slug: "kopi-sembalun-warisan-rinjani-dalam-secangkir-kopi",
    title: "Kopi Sembalun, Warisan Rinjani dalam Secangkir Kopi",
    metaTitle: "Kopi Arabika Sembalun Lombok & Peluang GI Tourism",
    metaDesc: "Terdaftar sebagai IG E-IG.24.2022.000015, Kopi Arabika Sembalun Lombok didorong DJKI berkembang lewat konsep GI Tourism dan penguatan mutu.",
    keywords: "Kopi Sembalun, Indikasi Geografis kopi, GI Tourism DJKI, kopi Arabika Lombok Timur",
    excerpt: "Kopi Arabika Sembalun di kaki Rinjani (1.300 mdpl) yang terdaftar Indikasi Geografis kini didorong DJKI lewat konsep wisata GI Tourism.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/kopi-sembalun-warisan-rinjani-dalam-secangkir-kopi?kategori=ki-komunal",
    body: `
<h2>Keunggulan Kopi Arabika Sembalun</h2>
<p>Tumbuh di kaki Gunung Rinjani pada ketinggian sekitar <strong>1.300 mdpl</strong> di Kabupaten Lombok Timur, NTB, <strong>Kopi Arabika Sembalun</strong> dikenal memiliki tingkat keasaman relatif rendah dibanding kopi dari daerah lain.</p>
<p>Ketua MPIG Kopi Arabika Sembalun <strong>Habibullah</strong> mengisahkan kebangkitan kopi lokal dimulai sekitar 2010 oleh para penggiat kopi setelah sebelumnya hasil panen masyarakat sulit terjual dengan harga layak.</p>

<h2>Nilai Tambah Sertifikat IG dan GI Tourism</h2>
<ul>
  <li>Resmi terdaftar sebagai Indikasi Geografis pada <strong>9 Januari 2023</strong> dengan nomor registrasi <code>E-IG.24.2022.000015</code>.</li>
  <li>Logo IG memudahkan konsumen mengenali keaslian produk sekaligus mengangkat kepercayaan diri petani lokal.</li>
  <li>Dirjen KI <strong>Hermansyah Siregar</strong> mendorong pengembangan konsep <strong><em>Geographical Indication Tourism</em> (GI Tourism)</strong> yang memadukan pertanian, UMKM, dan wisata pengalaman dari kebun hingga secangkir kopi.</li>
</ul>
<p>DJKI menekankan pentingnya kolaborasi pemda, MPIG, petani, dan pelaku wisata untuk menjaga mutu serta ketertelusuran asal produk secara berkelanjutan.</p>
${ctaBox({ text: "Produk kopi dan F&amp;B lokal Anda juga wajib mengamankan nama brand sendiri.", href: "/layanan/daftar-merek", label: "Daftar Merek F&amp;B Sekarang" })}
`.trim(),
  },
  {
    id: "art-djki-kik-03",
    categoryId: "cat-ki-komunal",
    category: "KI Komunal",
    dateIso: "2026-11-10T10:00:00+07:00",
    dateText: "Selasa, 10 November 2026",
    slug: "djki-siapkan-ruu-untuk-lindungi-kekayaan-intelektual-komunal",
    title: "DJKI Siapkan RUU untuk Lindungi Kekayaan Intelektual Komunal",
    metaTitle: "DJKI Siapkan RUU Kekayaan Intelektual Komunal (KIK)",
    metaDesc: "DJKI menggelar FGD kajian RUU KIK untuk memperkuat pelindungan budaya dan hayati di atas PP No. 56/2022 termasuk tata kelola di era AI.",
    keywords: "RUU KIK, Kekayaan Intelektual Komunal, PP 56 2022, DJKI, benefit sharing",
    excerpt: "DJKI mengadakan FGD penyusunan kajian RUU KIK agar kekayaan budaya dan hayati Indonesia memiliki payung hukum kuat setingkat undang-undang.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/djki-siapkan-ruu-untuk-lindungi-kekayaan-intelektual-komunal?kategori=ki-komunal",
    body: `
<h2>Mengapa Indonesia Membutuhkan RUU KIK?</h2>
<p>DJKI menggelar <em>Focus Group Discussion</em> (FGD) Penyusunan Muatan Substansi Kajian <strong>Rancangan Undang-Undang Kekayaan Intelektual Komunal (RUU KIK)</strong> di Hotel Gran Melia, Jakarta, pada <strong>10–12 November 2026</strong>.</p>
<p>Dirjen KI <strong>Hermansyah Siregar</strong> menyampaikan perlunya payung hukum setingkat undang-undang — memperkuat ketentuan yang saat ini berada di <strong>PP Nomor 56 Tahun 2022</strong> — agar kekayaan budaya dan hayati Indonesia terlindungi dari klaim pihak luar sekaligus mengatur akses, komersialisasi, dan pembagian manfaat (<em>benefit sharing</em>) secara adil.</p>

<h2>Isu Utama dalam FGD</h2>
<p>Direktur Hak Cipta dan Desain Industri <strong>Agung Damarsasongko</strong> menjelaskan forum ini memetakan kesenjangan regulasi terkait inventarisasi, dokumentasi, pelindungan, dan pemanfaatan KIK bersama akademisi (Universitas Andalas, FH Universitas Padjadjaran), Kementerian Kebudayaan, Kementerian Lingkungan Hidup, BRIN, serta Ditjen Peraturan Perundang-undangan Kemenkum.</p>
<ul>
  <li>Rekonstruksi hukum dan pelestarian nilai kebudayaan.</li>
  <li>Tata kelola KIK di era digital dan kecerdasan artifisial (AI).</li>
  <li>Pelestarian keanekaragaman hayati serta harmonisasi lintas regulasi.</li>
</ul>
${ctaBox({ text: "Pelajari strategi perlindungan aset brand dan karya usaha Anda bersama konsultan kami.", href: "/layanan", label: "Jelajahi Layanan HAKASA" })}
`.trim(),
  },
  {
    id: "art-djki-kik-04",
    categoryId: "cat-ki-komunal",
    category: "KI Komunal",
    dateIso: "2026-07-28T10:00:00+07:00",
    dateText: "Selasa, 28 Juli 2026",
    slug: "merek-terdaftar-kopi-malotong-sukses-tembus-pasar-global",
    title: "Merek Terdaftar, Kopi Malotong Sukses Tembus Pasar Global",
    metaTitle: "Kisah Kopi Malotong: Daftar Merek hingga Ekspor Global",
    metaDesc: "Bermula dari usaha keluarga di Tana Toraja, Kopi Malotong mendaftarkan merek di DJKI pada 2019 hingga sukses masuk Official Store dan ekspor ke 4 negara.",
    keywords: "Kopi Malotong, manfaat daftar merek UMKM, asas first to file, syarat official store Shopee",
    excerpt: "Pendaftaran merek resmi membantu Kopi Malotong asal Tana Toraja membuka Official Store di marketplace sekaligus menembus pasar Inggris, Jerman, China, dan Malaysia.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/merek-terdaftar-kopi-malotong-sukses-tembus-pasar-global?kategori=ki-komunal",
    body: `
<h2>Dari Usaha Keluarga Tana Toraja ke Pasar Ekspor</h2>
<p><strong>Kopi Malotong</strong> asal pegunungan Tana Toraja, Sulawesi Selatan, bermula dari usaha keluarga <em>Sinar Uston</em> pada 1990 sebelum bertransformasi menjadi merek "Malotong" (berarti "hitam") pada 2010. Melalui pembinaan petani lokal, pengolahan pascapanen (<em>full wash, semi wash, natural</em>), dan tiga tahap sortasi biji, kopi ini kini menembus pasar ekspor <strong>Inggris, Jerman, China, dan Malaysia</strong>.</p>

<h2>Peran Vital Pendaftaran Merek bagi UMKM</h2>
<p>Pemilik usaha <strong>Semuel Rombe Tombe</strong> mendaftarkan merek secara daring ke DJKI pada 2019. Langkah tersebut langsung membuka berbagai peluang bisnis:</p>
<ul>
  <li>Menjadi syarat pembukaan <strong><em>Official Store</em> di Shopee, Tokopedia, dan TikTok</strong>.</li>
  <li>Memperlancar administrasi ekspor serta meningkatkan omzet.</li>
  <li>Membuka kerja sama distributor maupun peluang waralaba (<em>franchise</em>).</li>
</ul>
<p>Ia mengingatkan pelaku UMKM untuk memahami asas <strong><em>first-to-file</em></strong> dalam hukum merek agar tidak mengalami <em>take down</em> di marketplace, kendala bea cukai, atau gugatan hukum akibat merek didaftarkan pihak lain lebih dulu.</p>
${ctaBox({ text: "Ingin merek Anda aman untuk Shopee Mall, TikTok Shop Mall, maupun ekspansi pasar?", href: "/layanan/setup-shopee-mall", label: "Cek layanan Setup Shopee Mall" })}
`.trim(),
  },
  {
    id: "art-djki-kik-05",
    categoryId: "cat-ki-komunal",
    category: "KI Komunal",
    dateIso: "2026-07-19T10:00:00+07:00",
    dateText: "Minggu, 19 Juli 2026",
    slug: "sawo-sukatali-sumedang-indikasi-geografis-tembus-ekspor",
    title: "Mengkal di Luar, Manis dan Lembut di Dalam: Kenalan dengan Sawo Sukatali",
    metaTitle: "Sawo Sukatali Sumedang: Nilai Ekonomi Indikasi Geografis",
    metaDesc: "Pelindungan Indikasi Geografis mengangkat harga jual Sawo Sukatali Sumedang dari Rp3.500 menjadi Rp7.000–Rp8.000/kg hingga ekspor ke Malaysia dan Dubai.",
    keywords: "Sawo Sukatali Sumedang, Indikasi Geografis DJKI, manfaat IG bagi petani, ekspor produk lokal",
    excerpt: "Sejak terlindungi Indikasi Geografis, harga jual Sawo Sukatali di tingkat petani naik dua kali lipat dan menembus pasar Malaysia, Dubai, hingga Kuwait.",
    sourceUrl: "https://dgip.go.id/artikel/detail-artikel-berita/mengkal-di-luar-manis-dan-lembut-di-dalam-kenalan-yuk-dengan-sawo-sukatali?kategori=ki-komunal",
    body: `
<h2>Ciri Khas Sawo Sukatali Sumedang</h2>
<p>Tim Pengawas Indikasi Geografis DJKI melaksanakan pemantauan terhadap produk IG <strong>Sawo Sukatali</strong> di Kabupaten Sumedang, Jawa Barat, bersama Ketua Asosiasi Petani Sawo (ANISA), <strong>Pepen Permana</strong>. Buah unggulan ini memiliki ciri bentuk lonjong, kulit sangat tipis, rasa manis, daging lembut tanpa serat kasar ("berpasir"), dan tetap mengkal saat siap petik.</p>

<h2>Dampak Nyata Pelindungan Indikasi Geografis</h2>
<ul>
  <li>Jumlah petani penggarap bertumbuh dari <strong>559</strong> menjadi lebih dari <strong>700 orang</strong> di Kecamatan Situraja, Cisitu, Ganeas, dan Darmaraja.</li>
  <li>Harga jual di tingkat petani melonjak dari kisaran <strong>Rp3.500/kg</strong> menjadi <strong>Rp7.000–Rp8.000/kg</strong>.</li>
  <li>Berhasil menembus pasar ekspor ke <strong>Malaysia, Dubai, dan Kuwait</strong> melalui eksportir.</li>
</ul>
<p>Ke depan, asosiasi bersama DJKI terus mendorong optimalisasi penggunaan label IG pada produk beredar, pemutakhiran Dokumen Deskripsi, regenerasi pengurus, serta menjaga konsistensi mutu di tengah tantangan logistik internasional.</p>
${ctaBox({ text: "Bangun daya saing dan nilai jual produk lokal Anda dengan identitas merek yang sah.", href: "/layanan/daftar-merek", label: "Konsultasi Merek HAKASA" })}
`.trim(),
  },
];

function main() {
  const now = Date.now();
  const lines = [];
  lines.push("-- HAKASA Group Fase 7A: 3 Kategori + 15 Artikel Resmi DJKI (dgip.go.id)");

  for (const cat of CATEGORIES) {
    lines.push(
      `INSERT OR IGNORE INTO categories (id, name, slug, created_at) VALUES (${sqlStr(cat.id)}, ${sqlStr(cat.name)}, ${sqlStr(cat.slug)}, ${now});`,
    );
  }

  for (const art of ARTICLES) {
    const pubMs = new Date(art.dateIso).getTime();
    const fullContent = `${art.body}\n\n${creditBox({
      sourceUrl: art.sourceUrl,
      dateText: art.dateText,
      originalTitle: art.title,
    })}`;

    lines.push(
      `INSERT OR REPLACE INTO articles (id, title, slug, category, category_id, image, excerpt, content, meta_title, meta_desc, keywords, is_published, published_at, author_id, created_at, updated_at) VALUES (${sqlStr(art.id)}, ${sqlStr(art.title)}, ${sqlStr(art.slug)}, ${sqlStr(art.category)}, ${sqlStr(art.categoryId)}, NULL, ${sqlStr(art.excerpt)}, ${sqlStr(fullContent)}, ${sqlStr(art.metaTitle)}, ${sqlStr(art.metaDesc)}, ${sqlStr(art.keywords)}, 1, ${pubMs}, 'user-super-admin', ${pubMs}, ${pubMs});`,
    );
  }

  const outPath = path.join(process.cwd(), "scripts", "djki-articles.sql");
  fs.writeFileSync(outPath, `${lines.join("\n")}\n`, "utf8");
  console.log(`Generated ${outPath} with ${CATEGORIES.length} categories and ${ARTICLES.length} articles.`);
}

main();
