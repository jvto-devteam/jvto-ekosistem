# Handoff 2026-12-07b: Proyek 1, atribusi penurunan klik Google (lanjutan `handoff-2026-12-07-gsc-drop.md`)

Branch: `claude/jolly-edison-029h0o` di kedua repo. Commit `bold-tesla` (#83) sudah di-merge ke branch ini.
Merge ke `main` / `live` menunggu izin pemilik. Deploy berurutan, satu per satu.

## 1. Yang diukur (GSC produksi, 2026-12-07, tanpa dimensi country)
| Hal | Angka | Vonis |
|---|---|---|
| Total | 9,4 → 6,0 klik/hari; 2025 jendela sama −18% | ±separuh musiman |
| `/tours/from-*` (tanpa utm) | klik 31/14 hari → 4/10 hari; posisi ~9 → 14–16 (11-19) → 21–28 (11-27); kontrol `/travel-guide` ~6–7 | **sisa penurunan nyata, hanya keluarga tour** |
| Hub `/tours/from-bali` | 8 klik pos 10,8 → 0 klik pos 24,9; impresi datar | paling parah |
| H3 permalink review | PDP yang kehilangan link terbanyak (89→8) turun paling sedikit; hub Bali tanpa link review turun paling dalam | **gugur** |
| H5 brand "java volcano tour" | Okt 0,3/hari, A 0,57 (pencilan), B 0,3 | **gugur** (kembali ke rata-rata) |
| Komit 11-19/20 dan 11-27 | tiap kandidat dibantah skeptik 3 lensa; HTML lokal 11-18 vs 11-26: ±20 kata + rating Organization dihapus (kontrol juga) | tidak ada commit terbukti |
| SERP komersial (WebSearch, bukan Google asli) | agregator #1–5 pada beberapa kueri, tapi kondisi lama; posisi JVTO pada kueri kepala bernama tetap/membaik | lemah |
| URL utm GBP | "unknown to Google"; tautan panel Business Profile / Things to Do pada kueri brand | bukan pembanding web; relevan ke proyek 2 |

Catatan metode di `state/qa/gsc-2026-12-07-before.json` → `methodNotes` (dimensi country membuang baris kueri anonim).

## 2. Yang dikerjakan di branch ini (kebersihan, bukan janji pemulihan posisi)
- Kontrak tour: field baru `lastReviewed` (2026-12-07, tanggal terakhir isi/JSON-LD PDP berubah) di 17 kontrak.
  `effective_date` tetap 2026-08-07 (tanggal ekstraksi data). `build-tourist-trip.mjs` → WebPage `dateModified`
  memakai `lastReviewed`. Uji: `scripts/test/build-tourist-trip.test.mjs`. Registry ekspos: `data-exposure-registry.json`.
- Hub `/tours`, from-bali, from-surabaya: `meta.lastReviewed` + kembaran payload → 2026-12-02 / 2026-12-03.
- jvto-web: sitemap PDP membaca `lastReviewed` (fallback `effective_date`).
  Lokal: 22 URL tour berubah lastmod, 70 lainnya identik dengan live; kontrol `/travel-guide` dateModified identik live.
- Aturan baru di `CLAUDE.md` (Data rules): naikkan `lastReviewed` di commit yang sama dengan edit isi.
- Tidak dikerjakan, dengan alasan: CTA pilar → hub (destinasi dijual dari Bali dan Surabaya, tidak ada satu hub yang benar;
  pilar sudah mendaftar semua tour sejak 8ed1263); ImageObject.creator (sudah `@id` Person/Organization di live).

## 3. Verifikasi yang dijalankan
ekosistem: `render:web-content` → `render:llms`, `test:review-schema`, `test:schema` (93 file lulus), `check:single-home`,
`validate:schema` = exit 0. `test:booking-sync` exit 1 **juga di main tanpa perubahan ini** (fixture temp hilang), CI tidak menjalankannya.
jvto-web: `tsc --noEmit`, `npm run build`, `validate schema`, `validate routes`, `test:stale`, 75 tes sitemap/route = lulus.

## 4. SESI BERIKUTNYA
- Minta izin pemilik merge PR ekosistem dulu, lalu jvto-web (tidak berdekatan). Tutup #83 bila PR baru di-merge.
- Ukur ulang 16 Des (`trig_01H7VYakYUkuhF5YMgM7iJc2`) dan 30 Des (`trig_018ZhAhEEmvJNsuz7yztApM2`): page+date tanpa country,
  `/tours/from-*` vs kontrol `/travel-guide/*`, plus pasangan query+page di `before.json`.
- Uji recrawl vs tanggal turun (19 URL, URL Inspection + page+date, 2026-12-07) **SELESAI**: semua 19 terindeks, canonical cocok.
  8 dari 14 penurunan bertanggal jatuh pada 11-27/28 **tanpa memandang tanggal crawl**. `from-surabaya/bromo-madakaripura-ijen-3d2n`
  terakhir di-crawl 11-25 22:18 UTC (sebelum deploy 11-27) dan tetap turun 20,5 → 38,8; `…-malang-6d5n` (crawl 11-18) 8,0 → 32,6 (data tipis).
  Kesimpulan: tahap 11-27/28 **bukan** akibat perubahan halaman yang dilihat Google → faktor sitewide / algoritme / SERP / campuran kueri.
  Semua halaman Bali yang punya data turun; yang tidak turun semuanya Surabaya (hub Surabaya, ijen-2d1n, malang-5d4n, ijen-papuma-4d3n).
  Impresi naik di sebagian besar halaman (hub Bali 113 → 183): sebagian kemerosotan rata-rata = kueri baru yang ranking dalam (belum dicek per kueri).
  Langkah berikut yang paling bernilai: GSC query+page untuk hub Bali dan 2 PDP Bali, kohort kueri yang sama A vs B, untuk memisahkan demosi dari pengenceran.
- Perubahan 12-01..12-07 (judul batch 12-02, /id/ dicabut lalu dipulihkan, mosaic/FAQ PDP 11→19, ImageObject 1→25) mencampuri pengukuran 16 Des.
- Jangan ubah title/description batch 12-02 sebelum 16 Des.
