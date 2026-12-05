# Blueprint: JVTO Forensic Digital Trust Fortress

Disusun 2026-12-05. Acuan untuk membangun ulang javavolcano-touroperator.com: mekanika bukti, struktur data, unifikasi
entitas dan Knowledge Graph, algoritma kebocoran indeks, sitemap, kanibalisasi klaster, mekanika isi GEO, konversi,
konsep front-end, dan gerbang anti-regresi.

Label angka: **[TERUKUR]** = diukur sendiri di sesi ini dari server hidup atau API resmi (tanggal disebut);
**[LAPORAN]** = dikutip dari dokumen sumber, belum diukur ulang; **[DIDUGA]** = kesimpulan yang belum dibuktikan.
Angka basi begitu jendelanya lewat: ukur ulang sebelum dikutip (`state/PRIORITIES.md`, aturan pengukuran 5).

---

## 0. Niat, definisi, dan dua jawaban

**Niat pemilik (dirumuskan ulang):** keunggulan fisik JVTO (izin usaha, pendiri polisi pariwisata aktif, dokter
pemeriksa, kru berlisensi, pemantauan PVMBG/BBKSDA) diubah menjadi bukti digital yang (1) bisa dicek sendiri oleh
manusia, (2) bisa dikutip AI tanpa salah tafsir, (3) tersusun MECE dengan satu rumah per fakta, dan (4) mengantar
pengunjung ke transaksi yang transparan dan terlindungi.

**Definisi kerja "Forensic Digital Trust Fortress":** setiap klaim yang tampil punya rantai
`klaim → rekord SSOT → dokumen asli (nomor, penerbit, tanggal, SHA-256) → konfirmasi pihak ketiga`, dan rantai itu
terbaca di DOM dan di JSON-LD dengan `@id` yang sama.

**Apakah plugin Data langkah yang tepat?** Tepat untuk lapisan pengukuran: query GSC/GA4/Ads/backoffice, rekonsiliasi
purchase (G17), dan audit ulang G1–G17. Plugin itu sudah disesuaikan ke JVTO (skill `jvto-data-context`,
`jvto-recon-purchase`). Plugin itu **tidak** menyelesaikan masalah inti blueprint ini: kebocoran indeks, KG,
kanibalisasi, dan bukti adalah urusan arsitektur dan isi di `jvto-ekosistem` dan `jvto-web`. Perkiraan porsi
[DIDUGA]: ±20% pekerjaan (ukur dan audit), 80% sisanya di dua repo.

**Akses:** Google Drive (baca; tulis hanya untuk file yang dibuat konektor), Gmail, GSC/GA4/Ads/Business Profile
(JVTO_GOOGLE), backoffice (JVTO_OPS), Firecrawl untuk halaman publik. Kelima folder Drive sudah dibaca penuh.

## 1. Sumber yang dikonsolidasikan

| # | Sumber | Isi | Catatan |
|---|---|---|---|
| S-R | Google Sites "Bedah Algoritma Google & Cetak Biru Pengambilalihan SERP — JVTO vs. Seek Sophie" | 4 lapisan Google, 6 temuan Seek Sophie, matriks 9 dimensi, 5 sabotase, 5 workstream/20 tugas, 5 gerbang CI, target minggu ke-16, 14 referensi | Data 25 Agu–24 Nov 2026. Sumber Doc: "Strategi JVTO Menggantikan Seek Sophie" (My Drive) |
| S-A | Drive `JVTO_Competitive_SEO_Audit_Ijen_Source` | Audit head keyword "ijen" (10 URL, 16 tabel, 9 tugas) | Snapshot 24 Nov 2026 |
| S-B | Drive `JVTO_Ijen_Intelligence_Studio_Complete` | Blueprint pilar Kawah Ijen (44 tabel, 25 tugas), PDF baseline SERP, skill image-publishing | Snapshot 24 Nov 2026 |
| S-C | Drive `Dokumen & Regulasi` | 17 PDF = 11 dokumen unik (NIB, AHU, Akta, NPWP, Profil Perseroan, Sprin POLPAR Juli 2023, SE BBKSDA, PVMBG, notis tiket Tumpak Sewu) | Berisi data pribadi pihak ketiga |
| S-D | Drive `jvto-image-pipeline` | 18 WebP 1200×900, registry, skrip, ±390 foto WhatsApp | 14 dari 18 sudah dipakai repo |
| S-E | Drive `jvto-ekosistem` | Cermin repo (Okt 2026) | Repo lokal lebih baru dan dipakai |
| S-M | Pengukuran sesi ini | GSC 90 hari (2026-09-03 → 12-02), sitemap live, header/canonical/JSON-LD live, repo | [TERUKUR] 2026-12-05 |

## 2. Status klaim laporan terhadap produksi hari ini

Laporan forensik (S-R) memakai data s.d. 24 Nov. Sebagian sudah diperbaiki sejak itu. [TERUKUR] 2026-12-05:

| Sabotase laporan | Sekarang | Bukti |
|---|---|---|
| sab1 Kueri faktoid zero-click, pilar di posisi 30+ | **Masih** | GSC 90 hari: "mount ijen" pos 30,2 (81 imp); "mount bromo" pos 31,7 (61); "ijen height" 63 imp 0 klik |
| sab2 Konflik NIB lama 0220001393513 (GetYourGuide s260697), "2016", "Surabaya" | **Masih**, di luar situs | Tindakan pemilik (OD3) |
| sab3 Kru sebagai pengulas, `aggregateRating` di Organization, 17 kontrak `ratingValue: 0` | **Selesai** | PDP 4D3N: 9 Review unik, 0 nama kru; keputusan `org-rating-removed`; 0 kontrak berisi `ratingValue: 0` |
| sab3b Trustpilot `isPrimary` (63 ulasan) vs Google Maps (206) | **Masih**, dan bertentangan dengan keputusan "Google Maps-only public rating" | `review-platforms.json` |
| sab4 Sitemap lama, aset `legacy.*`, `/my-booking`, UTM | **Sebagian** | `sitemap-update.xml` dan `sitemap-video.xml` 404 (registrasi di GSC belum dicek, perlu OD2); `legacy.*` 0 rujukan; `/my-booking/*` meta noindex; UTM masih tampil (bab 6) |
| sab5 Organization dipangkas di `/verify-jvto`, hash tak tampil, ImageObject tanpa lisensi, breadcrumb tanpa nama | **Sebagian** | Breadcrumb beres. `/verify-jvto` tanpa `hasCredential`; 0 hash 64-hex tampil; ImageObject tanpa 5 field lisensi: `/` 43/43, `/verify-jvto` 43/43, `/travel-guide/ijen-health-screening` 17/50, `/destinations/ijen-crater` 8/98 |
| Fakta rute Ijen bertentangan (S-A, S-B) | **Sebagian** | Masih ada 3 km / 6 km / 9 km; 1.800 vs 1.872 m; 2.386 vs 2.379 m; mulai 01:00 vs 02:00; "Fully accessible"; 600°C tanpa sumber; UNESCO/Geopark 0 kali. Sudah beres: 530/750 m, musim April–Oktober, Bondowoso disebut |

**Inkonsistensi internal laporan S-R** (jangan dikutip tanpa koreksi): "+435% lift" dari 43 ke 250 klik seharusnya +481%;
"11 item duplikat" vs "10 duplicate Review nodes"; panel 30 vs 36 kueri; target "≥35%" disebut "menembus Tier 2" padahal
Tier 2 = 43,6%; rentang posisi pilar "13,1–32,8" tidak cocok dengan tabel GSC-nya sendiri; "subdirektori 5 bahasa" hanya
menyebut 4; LCP Home 1,4 dtk dibandingkan dengan koleksi Bromo Seek Sophie (tidak setara); `uploadDate` video 2026-12-10
adalah placeholder.

## 3. Lapisan Bukti (Evidence Vault): mekanika fisik → digital

### 3.1 Model rekord
Satu rekord per dokumen, bukan per halaman:

| Field | Isi | Contoh |
|---|---|---|
| `id` | kunci stabil | `bbksda-se-2047` |
| `type` | jenis dokumen | NIB, SK AHU, Sprin, SE BBKSDA, laporan PVMBG |
| `issuer` | penerbit | BBKSDA Jawa Timur |
| `number` | nomor persis seperti tercetak (semua varian bila dokumen menomori dirinya dua cara) | `SE.2047/K.2/BIDTEK.1/KSA/8/2023` |
| `issued` / `effective` / `validUntil` | tanggal | 2023-08-09 / 2023-08-12 / null |
| `sha256` | hash berkas yang dipublikasikan | hex 64 karakter |
| `redaction` | `public` / `redacted` / `private` | Akta = `redacted` (hash saja) |
| `evidencePage` | halaman HTML bukti yang bisa diindeks | `/verify-jvto/legal#se-2047` |
| `rawFile` | PDF mentah (`X-Robots-Tag: noindex`, bab 6) | `/legal/...pdf` |
| `corroboration[]` | konfirmasi independen | berita, registri resmi |

Pakai ulang, jangan buat sistem baru: `credentials.json`, `verify-jvto-assets-inventory.json`,
`corroboration-ledger.json`, `scripts/verify-evidence-hashes.mjs`.

### 3.2 Inventaris dokumen Drive "Dokumen & Regulasi" terhadap repo

| Dokumen | Nomor | Tanggal | Data pribadi | Status di repo |
|---|---|---|---|---|
| NIB (OSS, tanda tangan BSrE) | 1102230032918 | 2023-02-11 | rendah | Ada; **versi berkas beda** (Drive 531.443 B, repo 775.447 B) |
| SK AHU + Daftar Perseroan | AHU-0010187.AH.01.01.TAHUN 2023 | 2023-02-08 | sedang (nama, saham) | Ada, byte-identik |
| Akta Pendirian (Notaris Merryl Heidar Karennina) | Akta No. 04 | 2023-02-06 | **tinggi** (5 NIK, alamat, TTL) | **Belum ada**. Publikasi hanya hash + nomor/tanggal/notaris |
| NPWP badan | 62.802.938.1-656.000 | 2023-02-11 | rendah | Ada, byte-identik |
| Profil Perseroan AHU | ID unduhan 402611024091386996 | Nov 2026 | **tinggi** | Privat, sengaja tidak dipublikasikan |
| Sprin POLPAR patroli wisata | Sprin/1443/VII/HUK.6.6/2023 (lampiran: …/PAM.5.1.1/2023) | 2023-07-05 | sedang (5 polisi lain) | **Belum ada**. Kandidat bukti kedua yang menguatkan Sprin/4954/XI/2020, wajib redaksi |
| SE BBKSDA jam pendakian | SE.2047/K.2/BIDTEK.1/KSA/8/2023 | 2023-08-09 | rendah | Ada |
| SE BBKSDA pembukaan kembali | SE.1658/K2/BIDTEK.1/KSA/9/2024 | 2024-09-06 | rendah | Ada (nama berkas Drive "05012024…" menyesatkan) |
| SE BBKSDA penutupan sementara | SE.748/K2/BIDTEK.1/KSA/04/2024 | 2024-04-18 | rendah | Sebagian: di inventory, **tanpa entri `credentials.json`** |
| Laporan PVMBG Ijen naik ke Level II | 965.Lap/GL.03/BGV/2024 | 2024-07-12 | tidak ada | Ada (historis) |
| Pengumuman BBKSDA penutupan (kebakaran) | PG.2245/K.2-BIDTEK/KSA.04.01/B/9/2026 | 2026-09-04 | rendah | Ada |
| Pengumuman BBKSDA pembukaan 2026 | PG.2398/K.2/BIDTEK/KSA.04.01/B/9/2026 | buka 2026-09-28 | rendah | Ada |
| Notis tiket BUMDesa Sumber Makmur (Tumpak Sewu + Panorama + Goa Tetes) | — | berlaku 2024-12-24 | sedang | **Belum ada**. WNA Rp100.000 untuk 3 lokasi |
| Notis Pokdarwis Tumpak Sewu Semeru | — | berlaku 2024-03-01 | rendah–sedang | **Belum ada**. WNA Rp50.000 (kemungkinan diganti notis BUMDesa) |

Dokumen yang dikutip tetapi tidak dimiliki siapa pun: **SE.35/K2/BIDTEK.1/KSA/1/2024** (dasar surat sehat, saat ini
`media_sourced`), **PVMBG 263.Lap/GL.03/BGL./2023** (Ijen kembali Level I, 1 Agu 2023), **SE.1289/…/07/2024**
(penutupan 12 Jul 2024). Polis **asuransi** tidak ada di Drive maupun repo.

Bukti yang ada di repo tetapi tidak ada di Drive C: TDUP, HPWKI AHU-0001072, SIP dan STR dokter, Sprin/4954/XI/2020,
Sprin/70/II/HUK.6.6./2024, contoh surat sehat, KTA pemandu.

### 3.3 Koreksi terhadap sumber milik pemilik
- **Label KBLI:** NIB menulis 79121 = "Aktivitas Biro Perjalanan Wisata" dan 79911 = "Jasa Informasi Pariwisata".
  `verify-jvto-pages/legal.source.json` menyebut 79911 "Tour Operator" (salah) dan tidak mencantumkan 62019.
- **Tanggal keputusan publikasi NPWP:** `credentials.json` 2026-08-21, `verify-jvto-assets-inventory.json` 2026-10-22.
- **Akta No. 04 bertentangan dengan dirinya sendiri** (komisaris 125 lembar "Rp250.000.000"); SK AHU dan Profil
  Perseroan sama-sama menyebut 250 lembar Rp125.000.000. Bila dikutip, kutip angka AHU.

### 3.4 Keputusan pemilik yang dibutuhkan (fakta tentang diri sendiri)
- **Pangkat pendiri:** Sprin Juli 2023 menulis **AIPDA** dengan NRP yang sama; repo menulis **Bripka** di
  `organization.json`, beranda, halaman keselamatan polisi, governance, markets, blog. AIPDA lebih tinggi; "Bripka"
  kemungkinan dari Sprin 2020 dan berita 2021.

## 4. Struktur data dan SSOT (MECE)

Prinsip yang sudah berlaku tetap dipakai: lima core bernomor, satu rumah per fakta (`npm run check:single-home`),
jvto-web hanya merender (`web-renders-never-authors`), dan konflik diputus oleh registry fakta
(`fact-registry-arbitrates-conflicts`). Rekord baru yang dibutuhkan:

| Rekord | Rumah | Mengganti | Field inti |
|---|---|---|---|
| `route-profiles` | `1-knowledge-and-evidence-core/destination-knowledge/` | angka rute bebas di prosa pilar Ijen (3/6/9 km, 1.800/1.872 m, 2.386/2.379 m) | `routeId` (paltuding-rim, rim-round-trip, historical-gps-full), `distanceKm`, `gainM`, `minM`, `maxM`, `method` (GPS/pengukuran/kutipan), `source`, `routeProfileVerifiedAt` |
| `access-status` | sama | "Fully accessible" vs dasar kawah dilarang; jam mulai 01:00 vs 02:00 | `alertLevel`, `rim`, `floor`, `blueFire` (tidak dijamin), `regularClosure` (Rijik Jumat pertama), `gateHours` + `authority`, `sourceDoc`, `accessStatusCheckedAt`, `volcanicStatusCheckedAt` |
| `ticket-authority` Tumpak Sewu | sama | "entrance fee included" tanpa penerbit | `issuer` (BUMDesa Sumber Makmur), `price`, `effective`, `supersedes` (notis Pokdarwis), `sourceDoc` |
| provenance foto | `media/trip-photo-inventory.json` dan `gallery[]` | hanya `sha256` keluaran | `sourceFile`, `sourceSha256`, `capturedAt`, `consent` |

Aturan kesegaran: `dateModified` hanya naik bila isi berubah secara bermakna (sudah dipakai di `lastmod`), tidak pernah
otomatis.

## 5. Unifikasi entitas dan Knowledge Graph

### 5.1 Peta `@id`

| Entitas | `@id` | Pemilik graf |
|---|---|---|
| Organisasi | `https://javavolcano-touroperator.com/#organization` | ekosistem |
| Pendiri | `/#person` (dipakai sebagai `creator` foto) | ekosistem |
| Dokter pemeriksa | node Person di `people.json` | ekosistem |
| Kru | `/why-jvto/our-team/<slug>#person` | ekosistem |
| Destinasi | `/destinations/<slug>#attraction` | ekosistem (`generate-destination-schema.mjs`) |
| Tur | `/<slug>#tour` | ekosistem |
| Dokumen | `DigitalDocument`/`Legislation` dengan `identifier` SHA-256 | ekosistem |
| Foto | `<contentUrl>#image` | ekosistem saja; jvto-web tidak boleh menggandakan |

### 5.2 Perbaikan di situs
1. **Organization lengkap di `/verify-jvto`.** `jvto-web/src/components/seo/PageJsonLdCombined.tsx` baris 185 dan 244
   memangkas node Organization menjadi rujukan di semua rute selain `/`, termasuk halaman yang paling membutuhkan
   `hasCredential`, `memberOf`, `subjectOf`. [TERUKUR] `/verify-jvto` saat ini tanpa `hasCredential`.
2. **Hash tampil di DOM.** [TERUKUR] 0 string heksadesimal 64 karakter terlihat di `/verify-jvto`. Rantai forensik
   belum bisa dicek manusia tanpa hash di halaman.
3. **Lima field lisensi pada setiap ImageObject** (`creator`, `creditText`, `copyrightNotice`, `license`,
   `acquireLicensePage`), dengan `license` ke `/policy/image-license`, bukan `/policy/privacy#image-license` (anchor
   mati, S-D).
4. **Google Maps menjadi `isPrimary`** di `review-platforms.json` sesuai keputusan "Google Maps-only public rating".

### 5.3 Entitas destinasi
Ijen ditulis sebagai Banyuwangi **dan** Bondowoso, bagian Ijen UNESCO Global Geopark (pengakuan 24 Mei 2023, 21 geosite,
PIGGI) [LAPORAN S-A, S-B]. Pisahkan empat entitas: Ijen Volcano Complex, Kawah Ijen, TWA Kawah Ijen (dikelola BBKSDA),
Ijen UNESCO Global Geopark. Entitas pendukung: Paltuding, BBKSDA Jawa Timur, PVMBG.

### 5.4 Di luar situs (tindakan pemilik, OD3)
Hapus NIB lama 0220001393513 dari profil pemasok GetYourGuide s260697; perbaiki lokasi dan tahun TripAdvisor
("Surabaya", "2016"); hapus sebutan pengemudi "Pras" di Trustpilot (dikarantina `RULE-G2`); isi `inception` Wikidata
dengan rujukan independen; lengkapi `sameAs`. Laporan S-R mencatat ringkasan AI untuk "java volcano tour operator"
memperingatkan "verify the licence before booking" karena dua NIB berbeda [LAPORAN, panel 23 Okt 2026].

## 6. Algoritma kebocoran indeks dan sitemap

### 6.1 Klasifikasi terukur
[TERUKUR] GSC 90 hari, 2026-09-03 → 2026-12-02: 286 URL ber-impresi, 35.503 impresi, 708 klik.

| Kelas | URL | Impresi | Porsi | Klik | Contoh teratas |
|---|---|---|---|---|---|
| Di sitemap | 88 | 32.644 | 91,9% | 666 | — |
| Legacy / yatim | 19 | 1.320 | 3,7% | 25 | `/blog/2026-06-11-ijen-medical-checkup-requirement` 783 (308 → health-screening); `/packages/surabaya/3d2n/1` 179 dan `/2` 159 (301 → `/tours`); 9 PDF `/legal/*`, `/screening/*` 200 tanpa `X-Robots-Tag`; `/3d/*` (noindex, follow) |
| Permalink ulasan | 168 | 900 | 2,5% | 12 | 308 ke hub berhalaman, menunggu recrawl |
| URL ber-UTM | 11 | 639 | 1,8% | 5 | tautan Business Profile `utm_campaign=gbp_activities`, `gttd_spotinga`, `book_appointment`; canonical sudah bersih |

Sitemap live: 92 URL, 4 di antaranya nol impresi; hreflang en/id/x-default ada di HTML dan 48 `xhtml:link` di sitemap.

### 6.2 Aturan
1. **Himpunan tertutup.** Setiap URL ber-impresi harus termasuk route-index ∪ peta redirect ∪ daftar berkas bukti.
   Selain itu = bocor. Dijalankan sebagai sapuan GSC bulanan (gerbang GATE-IDX-LEAK, bab 11).
2. **Redirect ke padanan terdekat, bukan ke hub.** `/packages/surabaya/3d2n/1` dan `/2` (338 impresi) kini 301 ke
   `/tours`; arahkan ke PDP 3D2N yang setara.
3. **Berkas bukti.** Halaman HTML bukti diindeks (nomor, penerbit, tanggal, hash, tautan unduh); PDF mentah
   `X-Robots-Tag: noindex` agar AI mengutip halaman yang memuat konteks, bukan berkas lepas. NPWP.pdf dinilai
   tersendiri. Keputusan pemilik.
4. **UTM.** Ganti tautan Business Profile ke URL bersih (tindakan pemilik); atribusi kampanye lewat cara lain.
5. **Sitemap.** Hanya rute yang bisa diindeks, `lastmod` dari perubahan sumber (sudah, P0-LASTMOD). Setelah OD2
   (akses GSC `sc-domain`), hapus registrasi `sitemap-update.xml` dan `sitemap-video.xml` bila masih terdaftar.

## 7. Algoritma kanibalisasi klaster

Mekanisme: registry kueri → URL pemilik (field `queryOwner` pada answer block sudah ada dan diperiksa
`answer-block-claim-refs`), lalu ukur porsi impresi URL sekunder per klaster (G13). Pasangan [TERUKUR] 90 hari:

| Kueri | URL dan impresi | Status |
|---|---|---|
| "tour privado de 3 días en bromo e ijen desde surabaya" | ijen-bromo-madakaripura-3d2n 34 · bromo-madakaripura-ijen-3d2n 9 · `/tours/from-surabaya` 6 | P1-3D2N-TWINS berstatus DONE tetapi kueri belum pindah ke satu PDP |
| "visite privée de 3 jours à bromo et ijen de surabaya" | 23 vs 21 | sama |
| "3 tägige private tour in bromo und ijen von surabaya" | 23 vs 9 | sama |
| "bbksda ijen" | 7 URL: health-screening 56, `/blog` 6, blog lama 5, `/id` health 5, `/destinations` 3, ijen-crater 2, from-bali 1 | P1-BBKSDA-HOME berjalan; target G12 ≤4; ukur ulang ≥2026-12-24 |
| "ijen health certificate" | health-screening 16 (pos 2,25) vs blog lama 12 (pos 8,25) | blog lama sudah 308; tunggu recrawl |
| "tumpak sewu weather" | `/travel-guide/weather-and-closures` 20 vs pilar Tumpak Sewu 5 | tetapkan pemilik kueri |

Aturan: halaman pendukung (surat sehat, penutupan Rijik) **tidak** digabung ke pilar (S-A, S-B, dan keputusan yang ada);
301 hanya untuk duplikat murni (`consolidation-301-allowed`), setelah isi uniknya dipindah.

## 8. Mekanika isi GEO: pilar sebagai "Forensic Field Guide"

Kerangka dari S-R (dikutip, belum diuji pada JVTO): retrieval rank menjelaskan 32% varians sitasi; halaman yang muncul
di banyak sub-kueri fan-out 10,8× lebih mungkin dikutip; untuk penantang di peringkat 5, Cite Sources +115,1%, Quotation
+99,7%, Statistics +97,9%; Gemini mengutip pihak ketiga 83% (arXiv:2610.15033, 2311.09735) [LAPORAN].

Langkah, berurutan:
1. **Bereskan kontradiksi dulu.** Angka rute, status akses, dan jam dari rekord bab 4, bukan dari prosa.
2. **Triad bukti per blok jawaban.** Sitasi resmi (nomor SE BBKSDA, laporan PVMBG) + kutipan ahli (pendiri, dokter) +
   angka terukur, dengan `claimRefs` yang sudah divalidasi.
3. **Byline dan reviewer.** Pendiri sebagai penulis lapangan, dokter sebagai reviewer medis, kru sebagai kontributor.
4. **Galeri 12–18 foto lapangan berlisensi** per pilar (S-D: 4:3, ≤120 KB, caption hanya yang terlihat).
5. **Hub "things to do"** (Ijen, Bromo, Tumpak Sewu; listicle meraih ±21% sitasi [LAPORAN]). Perlu keputusan karena
   aturan satu rumah per fakta.
6. **Video berbab** (WS4 laporan) sebagai jalur pihak ketiga ke Gemini.
7. **Locale.** `/id/` sudah jalan (`id-locale-now`); `/de/` adalah keputusan (CTR Jerman 8,28% [LAPORAN]).

## 9. Konversi: transaksi yang transparan dan terlindungi

| Elemen | Isi | Sumber |
|---|---|---|
| Kartu paket live di pilar | `package_id`, `package_name`, `pickup_origin`, `duration`, `tour_type`, `minimum_pax`, `price_tiers`, `display_price`, `health_screening_included`, `availability`, `cancellation_policy_url`, `product_url` | S-A §7 |
| Harga 1 pax terlihat | tier per orang dari kontrak produk | S-B §7 |
| Kebijakan | "Lifetime Package Credit", bukan "free cancellation" (beda definisi Google) | S-B §7, CLAUDE.md |
| Perlindungan pembayaran | penjelasan Xendit dan status booking | PRODUCT.md jvto-web |
| Pengukuran | event purchase GA4 kini 148 untuk 69 booking dan bernilai invoice penuh; konversi primer Ads ikut menghitung lead | `state/purchase-recon/2026-11-29.json`, G17 |

## 10. Konsep front-end

Dasar: `jvto-web/DESIGN.md` v2 dan `jvto-web/PRODUCT.md`, yang sudah sejalan dengan niat ini: navy untuk otoritas, lime
untuk aksi, JetBrains Mono untuk data kredensial; prinsip "verifiability over vague credibility" dan "structured truth
beats decorative trust"; anti-referensi "badge-heavy audit boards".

Pola antarmuka:
- **Proof chip** di samping setiap klaim penting. Klik membuka panel/halaman bukti: nomor, penerbit, tanggal, hash,
  pratinjau, unduh.
- **Kartu status akses** dengan "terakhir dicek" dan otoritas, dari rekord `access-status`.
- **Ledger verifikasi** di `/verify-jvto`: tabel dokumen dengan hash dan konfirmasi pihak ketiga.
- **Wireframe pilar** (S-B §6): breadcrumb → definisi + "Reviewed by" → 6 quick facts → kartu status → trip planner →
  isi 8 bagian → terrain/rute → kartu paket → blok "operator terverifikasi" → "Official Sources and Review History".

## 11. Gerbang CI anti-regresi

| Gerbang laporan S-R | Status | Rencana |
|---|---|---|
| GATE-REV-01 nama kru ∩ pengulas | sudah tertutup secara isi | tambahkan tes bila belum ada |
| GATE-REV-02 tanpa Org aggregateRating, paritas DOM | tertutup (`org-rating-removed`) | pertahankan |
| GATE-IMG-01 5 field lisensi, 0 `legacy.*` | **terbuka** | gerbang baru di sapuan schema |
| GATE-IDX-01 breadcrumb bernama, canonical tanpa UTM, `/my-booking` noindex | sebagian tertutup | gabungkan dengan GATE-IDX-LEAK |
| GATE-OPS-01 status vulkanik ≤48 jam | belum dicek | gerbang baru |
| **Baru:** GATE-IDX-LEAK | — | sapuan GSC bulanan terhadap himpunan tertutup bab 6.2 |
| **Baru:** paritas Organization penuh di `/verify-jvto` | — | tes di jvto-web |

Setiap gerbang baru wajib punya tes yang menyuntikkan cacat (pola `schema-parity.test.mjs`).

## 12. Roadmap

Format penilaian `state/owner-preferences.md`: prioritas · dampak live · risiko error · energi pemulihan.

| # | Pekerjaan | Repo | Prioritas | Dampak | Risiko | Pemulihan |
|---|---|---|---|---|---|---|
| 1 | Rekord `route-profiles` + `access-status`, bereskan kontradiksi pilar Ijen | eko | P0 | tinggi (YMYL) | rendah | revert 1 commit |
| 2 | Google Maps `isPrimary` | eko | P0 | sedang | rendah | revert |
| 3 | Organization penuh di `/verify-jvto` + hash tampil | web + eko | P0 | tinggi (forensik) | sedang (paritas schema) | revert |
| 4 | 5 field lisensi pada semua ImageObject + GATE-IMG | eko + web | P0 | sedang | rendah | revert |
| 5 | Redirect `/packages/*` ke PDP setara; PDF bukti noindex + halaman HTML bukti | web | P1 | sedang | rendah | revert |
| 6 | Isi celah bukti: SE.748 entri, Sprin/1443 teredaksi, notis tiket Tumpak Sewu, hash Akta | eko | P1 | sedang | sedang (data pribadi, gerbang pemilik) | revert; jangan publikasikan sebelum redaksi diperiksa |
| 7 | Koreksi KBLI 79911 dan 62019 di halaman legal | eko | P1 | rendah | rendah | revert |
| 8 | Entitas Geopark + triad bukti + byline pada 3 pilar | eko | P1 | tinggi (GEO) | sedang (single-home) | revert |
| 9 | GATE-IDX-LEAK + GATE-OPS-01 | eko | P1 | sedang | rendah | revert |
| 10 | Tindakan di luar situs: GYG, TripAdvisor, Trustpilot, Wikidata, tautan GBP | pemilik | P1 | tinggi (KG) | rendah | — |
| 11 | Hub "things to do", video berbab, `/de/` | eko + web | P2 | tinggi jangka panjang | sedang | revert |

## 13. Antrean keputusan pemilik

1. Pangkat pendiri: AIPDA (Sprin Juli 2023) atau Bripka.
2. Publikasi Sprin/1443/VII/2023 dalam bentuk teredaksi.
3. Akta No. 04: hanya hash + nomor/tanggal/notaris.
4. PDF bukti `noindex`, halaman HTML bukti yang diindeks.
5. Hub "things to do" per destinasi.
6. Locale `/de/`.
7. Kembar 3D2N bila kueri terjemahan belum pindah per pengukuran ≥2026-12-24.

## Lampiran: angka GSC dan cara mengukur ulang

Properti `https://javavolcano-touroperator.com/`, `gsc_search_analytics`, dimensi `page` dan `query,page`, rentang
2026-09-03 → 2026-12-02, filter kueri berisi `ijen`, `bromo`, `tumpak`. Kueri bermerek dikeluarkan dari analisis
kanibalisasi. Klasifikasi URL: dibandingkan dengan `5-experience-engine/manifests/route-output-index.json` dan
`https://javavolcano-touroperator.com/sitemap.xml` pada 2026-12-05.
