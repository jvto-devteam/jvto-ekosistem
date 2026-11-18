# Handoff 2026-11-19: brief v1.3, Sesi A + llms.txt LIVE

Plan yang disetujui pemilik: `C:/Users/JAVA VOLCANO/.claude/plans/peaceful-noodling-waffle.md`
(goals G1-G8, guidance context, data structure, ledger 13 keunggulan, urutan sesi).
Brief: `E:/Users/JAVA VOLCANO/Downloads/jvto-brief-v1.3`. Drive "JVTO Forensic Architecture
Phase 2 Code": kodenya TIDAK ditempel (memundurkan file sekarang); hanya selisih nyata yang diambil.

Aturan pemilik untuk plan ini: nol pertanyaan teknis, cari keputusan lama dulu
(goals.json, trust-claims, handoff, memori, STATUS.yaml, git log -S), putuskan sendiri,
jangan sisakan masalah. Push diotorisasi oleh plan bila semua gerbang hijau
(ekosistem dulu, tunggu deploy, baru web).

## LIVE (terukur di produksi 2026-11-19)

Ekosistem `63e9d247` (run 44390426574 hijau, paritas live hijau). jvto-web `265f1d32`
(run 44390871660 hijau). Ukuran: `node state/brief-v1.3/measure-live.mjs <out>`;
sebelum = `state/qa/brief-v1.3-before/measure.json`, sesudah = `state/qa/brief-v1.3-after/measure.json`.

| Temuan | Sebelum | Sesudah |
|---|---|---|
| P01 "cash refund" di FAQ PDP / "unused portion" di panduan cuaca | 1 / 1 | 0 / 0 |
| P02 panel akomodasi Bromo 1D1N ("curated accommodation") | 1 | 0 (ijen-2d1n tetap 1) |
| P04 "one driver and one guide" di /tours | 1 | 0 |
| P05 `moderate_to_strenuous` di /, /tours, from-surabaya, from-bali | 6+7+5+2 | 0 |
| P09 "four policy pages"; ISIC "since 2015" | 1; 1 | 0; 0 |
| P14 "No packages currently available" | 1 | 0 |
| P15 "Request to Book" / "Book Your Adventure" | 1 / 1 | 0 / 0 |
| llms.txt "Plan B"; URL verify legal + police-safety | 0; 0 | 7; 1+1 |
| llms.txt ukuran | 34 KB | 58 KB |
| Kontrol /why-jvto/our-story (sha teks) | 4299a0b7 | 4299a0b7 |

Penjaga baru: `scripts/test/closure-remedy-single-rule.test.mjs` (di rantai `test:schema`).
Satu aturan penutupan/credit = teks policy; 8 berkas proyeksi dicek, 18 frasa dilarang.

Ikut diperbaiki (ditemukan dua putaran review independen):
- booking-information, homepage FAQ, POL-BPC-07/08/09/10/11, FAQ panduan, blog, `package-credit-rules.json`,
  `closure-plan-b-rules.json`: remedy penutupan, hangus <48 jam, gangguan penerbangan, syarat credit
  (paket/jumlah tamu/harga sama, transfer sekali) kini sama dengan policy.
- `/contact`: form dulu membuang isian tamu dan menampilkan "Booking request sent!". Sekarang
  membuka aplikasi email tamu beralamat JVTO (tidak ada endpoint server untuk form itu).

## Keputusan judgment sesi ini
- judgment: P03 bukan salah terjemah. Teks PVMBG Indonesia memang melarang turun ke dasar kawah.
  Status di jvto-web tidak diubah; narasi turun kawah di `ijen-crater.content.json:56` diberi syarat
  "only when the authority's current access rules permit descent".
- judgment: P08 tidak diubah. Keputusan `all-guides-attended-bbksda-training`: pengemudi memegang KTA-D,
  jadi "11 kru masing-masing memegang KTA" benar.
- judgment: policy menang atas semua salinan; isi policy sendiri tidak disentuh.
- judgment: web worktree terpisah `D:\jvto-web-brief` (cabang `fix/brief-v1.3`) karena `D:\jvto-web`
  punya perubahan belum-commit milik sesi lain (`CLAUDE.md`, `.claude/launch.json`). Junction
  `node_modules` ditolak Turbopack; worktree butuh `npm ci` sendiri.

## Sesi B (2026-11-19): data terkubur 29 file + 20 field -> 0 + 0

Commit sumber `fa047376`. `npm run report:exposure`: 106 file shown, 61 derived-of, 55 internal; field 166 / 15 / 41.
`npm run preflight` exit 0 (73 tes).

LIVE: ekosistem `dc4e628f` di `main`. Run 44397057947 berstatus failure HANYA di langkah terakhir
"Verify live pages show the ekosistem text" (`ECONNRESET` saat fetch, bukan isi); deploy + revalidasi sukses.
Cek yang sama dijalankan ulang dari lokal: paritas 61/62 (1 dikecualikan tertulis), exit 0;
`npm run verify:live -- --sitemap` 345 pass / 0 fail / 73 warning.
Ukuran: `node state/brief-v1.3/measure-sesi-b.mjs <out>`; sebelum/sesudah di `state/qa/brief-v1.3-sesi-b/`.

| Ukuran di produksi | Sebelum | Sesudah |
|---|---|---|
| llms.txt byte | 58.668 | 78.182 |
| llms.txt "How:" / "Boundary:" | 0 / 2 | 9 / 4 |
| llms.txt titik temu / aturan makan / negara tamu | 0 / 0 / 0 | 6 / 3 / 1 |
| llms.txt per tur: kode paket / gear to bring / ulasan unggulan | 0 / 0 / 0 | 17 / 17 / 10 |
| safety-on-tours "Road and Access Conditions We Plan Around" (teks tampak) | 0 | 1 |
| ijen-health-screening "7 reported; 5 confirmed" (teks tampak) | 0 | 1 |
| booking-information "How Your Crew Meets You" (teks tampak) | 0 | 1 |
| PDP ijen-2d1n "Journey stage:" (termasuk JSON-LD) | 0 | 10 |
| Kontrol /why-jvto/our-story (karakter teks tampak) | 6.469 | 6.469 |

Tidak ada perubahan jvto-web di sesi B (grid dirender komponen yang sudah ada).

Mekanisme baru (pakai ini, jangan mengetik ulang data di sumber halaman):
- `scripts/lib/operating-facts.mjs` = satu proyeksi dari file aturan. Blok grid di sumber panduan cukup menulis
  `{ "type": "grid", "dataRef": "<nama>" }`; `render-web-content-sources.mjs` mengisi `items`, dan
  `render-llms-txt.mjs` mencetak item yang sama. Nama: `road-situations`, `ijen-incident-totals`,
  `meeting-points`, `meeting-messages`, `meals`, `guest-countries`, `vehicle-ladder`.
- `scripts/lib/claim-chain.mjs` = mekanisme + manfaat + batas tiap klaim (dari `narrative-claims.json` dan
  `governance.json` -> `claimLimitations`), dibaca generator registry klaim DAN llms.txt langsung dari sumber
  (CI tidak menjalankan `render:evidence-amplification`, jadi llms.txt tidak boleh bergantung pada outputnya).
- Penjaga: `scripts/test/advantage-surface-matrix.test.mjs` (13 keunggulan x data halaman, JSON-LD, llms.txt;
  tiap nilai proyeksi harus tercetak; larangan helm/headlamp "provided", URL peta, waktu tempuh);
  `data-exposure-registry.test.mjs` gagal bila ada entri `to-show`.

Yang tampil baru: 3 halaman panduan (safety-on-tours: 12 profil jalan; ijen-health-screening: total insiden;
booking-information: titik temu kru + pesan WhatsApp), JSON-LD 17 PDP (tiap tahap tanggung jawab), llms.txt
58 -> 78 KB (How/Boundary per klaim, aturan makan, titik temu, 21 negara tamu, per tur: kode paket, jam aktivitas
pertama, perlengkapan yang dibawa, ulasan unggulan; per destinasi: gear dan kondisi).

Keputusan judgment sesi B:
- judgment: ukuran mengalahkan plan. 11 file jadi internal (biaya pemasok, daftar restoran, indeks peta, kalender
  ops yang semua tanggalnya sudah lewat), 7 derived-of. Tidak semua "to-show" layak tayang.
- judgment: TIDAK ditayangkan karena bertentangan dengan teks yang sudah tayang (lihat backlog `brief-v1.3-open`
  di `state/goals.json`): waktu tempuh `route-leg-index.json`, `pickup.mapsUrl`, baris gear "provided" kontrak
  (helm, headlamp), `destinations-master.json`, angka per negara (jumlah 74 vs totalPax 236).
- judgment: G4 tidak 35/35. Mekanisme + manfaat ada untuk C1-C9; batas tertulis untuk C1, C4, OPS-CONDITIONS,
  OPS-SCREENING, OPS-POLICE. 17 klaim POL-* tidak punya kalimat pemilik untuk itu; tidak dikarang.
- judgment: `guest-meeting-protocol.json` mendapat `guestFacing` + `guestFacingMessages` (terjemahan Inggris
  terstruktur dari SOP Indonesia; SOP aslinya tidak dirender).
- koreksi faktual: mekanisme C6 dan C9 di `narrative-claims.json` menyebut fitur yang tidak ada di halaman ulasan
  ("theme tags", "platform-based browsing"); disamakan dengan `why-jvto/reviews.source.json`.
- anggaran `schema-size-budget.test.mjs` 14 PDP dinaikkan sengaja (terukur + 5%).

## Belum dikerjakan (lanjut dari sini, urutan ini)

Sesi C, renderer web (mulai `cd /d/jvto-web-brief && git fetch && git rebase origin/live`):
- Dari sesi B: profil kru merender `routeFamiliarity`, `assignmentModel`, `escalationRole` (HTML + Person JSON-LD;
  sekarang hanya di llms.txt); tabel yang didesain untuk grid `dataRef` (sekarang kartu generik `GenericGrid`);
  field kontrak PDP v2 tanpa pembaca web sejak rollback 2026-10-27; `shortLabel` mencetak kode ops "(SUB)" di PDP.
- P06: label "Rendered from ecosystem" (`travel-guide/index.source.json:227`) dan lapisan ganda /policy
  (`officialBody` WAJIB tetap tampil; rapikan duplikasi di sumber).
- P07: tiga angka trek Ijen bertentangan (750 m di :79/:3744; GPS 797 m di :3581; FAQ ~530 m di :3764;
  selisih 1.800 -> 2.386 m = 586 m). Beri label scope per angka; jangan pilih satu angka tanpa sumber pemilik.
- P10: `TourGuestReviews` sebelum blok Trustpilot di PDP.
- P13: `src/lib/seo/reviewDetailMeta.ts:50`: review 186/282 dan 207/290 = tamu sama di Google dan
  Trustpilot; tambah platform ke title hanya saat bentrok.
- P16: indeks ulasan ber-anchor di `why-jvto/reviews/page.tsx` (16 URL tak terjangkau), link `/entity`.
- Sisa Drive: `externalEntities.ts` baca registry ekosistem (17 record, termasuk `djp`);
  `verifyEvidence.ts:261,266`; `tourPackageDetail.ts:183-187,415`; `builders.ts:576`; `TrustBar.tsx:40-54`;
  ekosistem `isPrimary` -> Google Maps, hash HPWKI `ca1fb1a4`, "bbksdajatim.org".
- `src/constants.ts:147,161` (`miniFaqs`, `faqs`): teks policy basi; tidak ada importer bernama, belum
  dibuktikan mati lewat dua putaran.

Sesi D: `scripts/ai-benchmark.mjs` + 40 pertanyaan (G7), `meta.intent` 13 intent (G5), P11, P12.

Temuan review yang dicatat, belum disentuh:
- llms.txt: `credentials.json` memuat kata internal "(see relatedAuthority)" dan menyebut Ministry of
  Forestry untuk aturan surat sehat, sedangkan baris lain menyebut BBKSDA SE.35.
- llms.txt baris press-recognition bilang "without any publication year or edition asserted", sementara
  blok Third-Party Recognition menyebut "4th Edition, 2018" (Stefan Loose).
- "One free reschedule" tayang di booking-information dan POL-BPC-10, tetapi sumber policy tidak punya
  klausul reschedule; policy juga menulis "detailed policy sections follow below" padahal tidak ada.
- "Last updated May 2026" di /travel-guide (keputusan `travel-guide-text-edits-by-approval`).

## Verifikasi cepat
```
cd /d/jvto-ekosistem && npm run preflight
node state/brief-v1.3/measure-live.mjs "$TEMP/m.json"
cd /d/jvto-web-brief && npm run verify:live -- --sitemap
```
