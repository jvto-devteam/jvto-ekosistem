# Laporan serah-terima: peta 4 lapis untuk 26 Page_ID

Tanggal: 2026-11-20. Sifat kerja: pemetaan keadaan nyata, read-only. Laporan ini tidak menilai sisi mana yang benar dan tidak memuat saran perbaikan.

Potret yang dibaca:

- L1 Audit: `JVTO - Audit Arsitektur Informasi & SSOT Master (2026)` (2 docx, 1 xlsx; ekspor Google Drive 2026-11-20).
- Brief: `jvto-brief-v1.3` (19 Nov 2026; crawl 345 URL live).
- L2 `D:\jvto-ekosistem`: cabang `chore/data-hygiene`, `94c3553c`.
- L3 `D:\jvto-web`: cabang `fix/pdp-itinerary-first`, `5aec52a4`. Ini checkout lokal, bukan cabang `live`.

## 1. Status hasil

| Hasil | Status | Lokasi | Catatan |
|---|---|---|---|
| G1 Inventaris | Selesai | `.audit/discovery/ekosistem-inventory.json`, `web-inventory.json`, `page-id-map.json` | 1.254 file terlacak ekosistem, 52 sumber halaman, 339 rute di indeks; 42 `page.tsx`, 23 + 26 aturan redirect, 154 URL 410, 25 file pembaca |
| G2 Peta arsitektur | Selesai, lulus | `.audit/archify/g2-architecture-map.html` | 44 node, 25 koneksi; 1 putaran perbaikan tata letak |
| G3 Peta alur data | Selesai, lulus | `.audit/archify/g3-dataflow-map.html` | 17 node, 16 alur; 0 putaran perbaikan |
| G4 Dashboard verifikasi | Selesai, lulus | `.audit/archify/g4-verification-dashboard.html` | 26 kartu, 6 badge; 1 putaran perbaikan teks; dibangun ulang setelah Fase 3 |
| G5 Jejak lapis | Selesai | `.audit/discovery/layer-trace.md` | 26 Page_ID, langkah L1 sampai L7 |
| G6 Laporan ini | Selesai | `.audit/discovery/handover-report.md` | |

IR Archify dan resi ada di `.audit/archify/ir/` dan `.audit/archify/validation-receipts.json`.

Yang tidak tercapai persis seperti diminta:

- **"9 cek" tidak bisa dihitung.** `validate --quality showcase --json` di Archify 3.2.0 mengembalikan lulus/gagal dan daftar diagnostik, tanpa sembilan cek bernama. Yang tercatat: gerbang `validate`, `deliver`, `check`, `browser-check`.
- **G4 tidak punya gerbang `browser-check`.** Jenis explainer hanya melewati `validate`, `deliver`, `check`.
- **Tidak ada pemeriksaan visual** atas ketiga halaman. Pratinjau file lokal ditolak di sesi ini. Archify mencatat satu persilangan garis di G2 untuk dilihat mata.
- **Rute L3 bukan `app/[lang]/**/page.tsx`.** Direktori itu tidak ada; peta memakai `src/app/(website)/**/page.tsx`.

## 2. Gambaran umum: niat, metode, konsep, mekanika

### Folder Audit (L1)

- **Niat.** Mengubah empat klaster (`/travel-guide`, `/why-jvto`, `/policy`, irisan dengan `/verify-jvto`) dari isi yang saling menumpuk menjadi 4 pilar MECE, tiap fakta dengan satu pemilik kanonis.
- **Metode.** Satu baris per `Page_ID` di tujuh tab workbook. Tab 1 sampai 4 terisi (URL dan metrik, narasi dan MECE, SEO dan GEO, UI dan interaksi). Tab 5 sampai 7 (kode dan schema, log eksekusi, scorecard GEO) hanya bernama.
- **Konsep.** SSOT sebagai "satu pertanyaan = satu pemilik kanonis"; aturan 1 pertanyaan per pilar; kapsul rujukan (ringkasan 1 sampai 2 kalimat + 1 tautan); plain-text grounding untuk tiap dokumen; larangan hardcode teks aturan terpisah di UI dan JSON-LD.
- **Mekanika yang dirancang.** Dua file JSON di repo Next.js (`ssot-entities-and-rules.json`, `page-registry.json`), peta 301 di `next.config.js`, urutan kerja Langkah 0 sampai 3, peta jalan 8 minggu.
- **Sumber data audit.** Halaman live, GSC (1 Mei sampai 17 Nov 2026), GA4 90 hari, Lighthouse mobile. Audit tidak menyebut `jvto-ekosistem`.

### Folder brief v1.3

- **Niat.** Memetakan seluruh permukaan publik (345 URL) dari sisi situs dan maksud pengunjung, lalu menetapkan kontrak per keluarga halaman.
- **Metode.** Crawl sitemap (`crawl_live.py`), pembangkit artefak (`build_architecture.py`), 26 keluarga F01 sampai F26, 16 temuan P01 sampai P16, gerbang A/B/C, tahap kerja W0 sampai W5.
- **Konsep.** Rantai klaim (klaim → manfaat → mekanisme → bukti → batas → tindakan); label OBSERVED / HYPOTHESIS / TARGET / OPEN; satu pemilik jawaban per maksud.
- **Hubungan dengan audit.** Keduanya memakai angka 26 untuk hal berbeda: 26 `Page_ID` (tiga klaster) dan 26 keluarga halaman (seluruh situs).

### Repo jvto-ekosistem (L2)

- **Lima domain.** Domain 1 sampai 4 masukan, domain 5 keluaran. 1.254 file terlacak: 86 / 94 / 24 / 32 / 456 file per domain.
- **Mekanika.** `render:web-content` membaca `*.source.json` dan menulis satu `website-output` dan satu `schema-output` per rute, plus `route-output-index.json` (339 rute). `server.mjs` melayani `/api/website/page`, `/api/schema/page`, `/api/website/routes`, `/api/file`.
- **Aturan tertulis repo.** "Single author": teks, angka, nama dan harga ditulis di ekosistem; jvto-web merender.

### Repo jvto-web (L3)

- **Tata rute.** 42 `page.tsx`; folder statis menang atas `[slug]`. Tidak ada segmen bahasa.
- **Mekanika baca.** Tiap pembaca di `src/lib/ecosystemContent/` mencoba checkout saudara lokal dulu, lalu HTTP ke ekosistem.
- **JSON-LD.** Satu pemancar bersama, `PageJsonLdCombined.tsx`, dengan jalur cadangan yang dibangun di web; halaman ulasan per-id membangun graf sendiri.
- **Dua lapis redirect.** `next.config.ts` lalu `src/middleware.ts` (yang juga mengembalikan 410).
- **Dokumen arsitektur.** `repo-correlation-and-vps-boundary.md`, `ecosystem-content-consumption.md`, `.claude/rules/page-families.md`, `schema-and-content-layer.md` ada; hanya judul bagiannya yang dibaca.

## 3. Temuan (keadaan nyata)

### Per Page_ID

- **22 VERIFIED.** Sumber ekosistem, entri indeks dan `page.tsx` ada; audit tidak merencanakan redirect.
- **2 MISMATCH: TG-11, TG-12.** Keduanya punya `*.source.json`, entri indeks, dilayani `travel-guide/[slug]/page.tsx`, HTTP 200 di crawl 19 Nov. Baris audit mencatat rencana 301 ke anchor halaman lain. Tidak ada aturan redirect untuk keduanya di kode.
- **WHY-07 OBSOLETE `[L2_MISSING]` `[L3_REDIRECTED]`.** Tanpa sumber ekosistem; `next.config.ts:191-195` mengalihkan ke `/verify-jvto`. Tab 2 audit mencatat hal yang sama; docx 01 menulis "hapus".
- **POL-05 OBSOLETE `[L1_ONLY]`.** `/privacy-policy` tidak ada di ekosistem, tidak punya `page.tsx`, tidak punya aturan redirect, dan tidak ada di crawl sitemap. Audit mencatat rencana 301 ke `/policy/privacy` dan 17 sesi GA4 dalam 90 hari.
- **`[EXTERNAL]`** tidak berlaku untuk satu pun dari 26 baris.

### Struktur

- **Sebelas panduan travel-guide berbagi satu `page.tsx`.** Daftar slug datang dari `route-output-index.json`, jadi ada-tidaknya halaman ditentukan di ekosistem.
- **Domain 2, 3, 4 tidak diminta oleh 26 halaman ini.** Pembaca yang menyebut domain 2 dan 4 melayani halaman tur dan destinasi, di luar 26 Page_ID.
- **`/verify-jvto` tidak punya Page_ID** walau audit menjadikannya pilar 2. Ia punya 5 sumber di ekosistem dan 5 `page.tsx` di web.
- **Navigasi.** Travel-guide dibaca dari ekosistem (`navLabel`, `navOrder`). Daftar why-jvto ditulis di tiga file web; daftar policy di dua file web; Footer dan Navbar memuat href tertulis.
- **Nama segmen.** Audit menulis `/why-jvto/our-team/[nama]`; di web `[slug]`.
- **File yang dirancang audit tidak ada di repo.** `ssot-entities-and-rules.json` dan `page-registry.json` tidak ditemukan di kedua repo; fungsi serupa dijalankan oleh `*.source.json`, `organization.json`, `credentials.json` dan `route-output-index.json`.
- **`source_trace` menunjuk file migrasi lama.** Contoh: `faqs/travel-guide-faq-page.json`, yang menurut catatan di file itu sendiri sudah dihapus 2026-10-10.

### Fakta (langkah L6, keberadaan token saja)

- 91 token dari sel `Entitas_Fakta_Terverifikasi` diperiksa di 17 Page_ID; 9 baris tidak punya token yang bisa diperiksa.
- 64 ada di file sumber halaman itu; 59 ada di website-output-nya.
- 22 tidak ada di file halaman tetapi ada di file lain domain 1 (contoh: NIB, nomor Sprin, nomor SE.1658, kode SOP).
- 5 tidak ditemukan di domain 1: `95/5` (dua kali), `reviews/63`, `reviews/374`, `987-3-7701-7881-0`.
- Meta title audit cocok persis untuk TG-04; untuk tujuh baris lain yang punya title, teks persisnya tidak ada di sumber maupun keluaran.

### Perbedaan angka antar dokumen (dicatat, tidak dinilai)

- Ulasan: audit menyebut 256 permalink; brief v1.3 mencatat 271; indeks ekosistem memuat 271 rute ulasan.
- Panduan: docx 02 menulis lingkup "TG-01 s.d. TG-08" dan "8 panduan inti"; workbook memuat TG-01 sampai TG-12.
- Seri G: tugas ini G1 sampai G6; brief v1.3 G1 sampai G7; v1.2 G1 sampai G10, dengan arti berbeda.

## 4. Batas pengukuran

- Potret adalah checkout lokal dan crawl 19 Nov, bukan produksi saat ini.
- Pencocokan token harfiah: "tidak ditemukan" berarti string itu tidak ada, bukan fakta itu tidak ada. Pencarian "file lain" hanya domain 1.
- Status membandingkan baris audit dengan isi repo untuk satu klaim: keberadaan dan pelayanan slug. Klaim lain di audit (duplikasi lintas klaster, batas peran MECE, zonasi CTA, struktur heading) tidak ditelusuri.
- 345 file HTML bukti crawl tidak dibaca satu per satu; yang dipakai `live-crawl.json`.
- Dokumen arsitektur jvto-web hanya dibaca judul bagiannya.
- Repo: tidak ada file terlacak yang diubah, tidak ada commit, cabang atau PR. Yang baru hanya `.audit/` (untracked) di jvto-ekosistem. Folder `.archify/` berasal dari tugas sebelumnya di sesi yang sama.

## 5. Pertanyaan untuk pemilik

1. **Untuk apa hasil ini dipakai selanjutnya?** Kegunaan peta setelah ini belum diketahui dan tidak diasumsikan.
2. **Folder `.audit/` dibiarkan untracked, dipindah, atau dihapus setelah dibaca?** Ia berada di dalam `D:\jvto-ekosistem`.
3. **Apakah 26 Page_ID ini cakupan final?** `/verify-jvto` (pilar 2 audit) dan 23 keluarga lain di brief v1.3 berada di luar peta.
4. **"9 cek" merujuk ke daftar yang mana?** Archify 3.2.0 tidak menampilkan sembilan cek bernama.
5. **Protokol L1 sampai L7 dan enam badge** memakai usulan sesi ini yang disetujui lewat rencana. Apakah ada definisi tertulis lain yang seharusnya dipakai?
6. **Status diukur terhadap checkout lokal jvto-web (`fix/pdp-itinerary-first`).** Apakah potret yang diinginkan cabang `live`?
7. **Apakah klaim audit lain** (duplikasi, batas MECE, heading, CTA) juga perlu ditelusuri dengan cara yang sama?
