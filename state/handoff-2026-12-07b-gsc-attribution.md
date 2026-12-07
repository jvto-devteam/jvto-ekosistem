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

## 4. Tayang (2026-12-07, izin pemilik)
- ekosistem #84 di-merge 19:47 UTC (`1fd52470`), deploy sukses. Live: `dateModified` PDP 5/5 node 2026-12-07
  (sebelumnya satu node 2026-08-07); sitemap `/tours` 2026-12-02, hub 2026-12-03; kontrol `/travel-guide/best-time-to-visit` tidak berubah.
- jvto-web #256 di-merge 19:55 UTC (`9ae9c934`), deploy sukses. Live sitemap (diukur ~20:05 UTC): 92 URL sebelum dan sesudah; tepat 22 berubah
  (17 PDP 2026-08-07 → 2026-12-07, 5 hub sudah dari #84); 0 URL non-tour berubah.
- #83 ditutup (isinya masuk lewat #84).

## 5. SESI BERIKUTNYA
1. Sitemap live sudah terverifikasi (§4). Catat di jvto-web: `npm run status:set -- GSC_CLICK_DROP_2026_11_26 IN_PROGRESS "<catatan lama + bukti live>"` di jvto-web (gabung dengan commit kode berikutnya).
2. Investigasi bernilai tertinggi: GSC query+page (tanpa country) untuk `/tours/from-bali` dan 2 PDP Bali, kohort kueri yang SAMA
   11-05..11-18 vs 11-27..12-06 → pisahkan demosi nyata dari pengenceran kueri baru. Semua halaman Bali turun; yang tidak turun semuanya Surabaya.
3. Ukur ulang 16 Des (`trig_01H7VYakYUkuhF5YMgM7iJc2`) dan 30 Des (`trig_018ZhAhEEmvJNsuz7yztApM2`): page+date tanpa country,
   `/tours/from-*` vs kontrol `/travel-guide/*`, plus pasangan query+page di `state/qa/gsc-2026-12-07-before.json`.
   Perubahan 12-01..12-07 (judul batch 12-02, /id/ dicabut lalu dipulihkan, FAQ PDP 11→19, ImageObject 1→25, lastmod 12-07) mencampuri angka 16 Des.
4. Jangan ubah title/description batch 12-02 sebelum 16 Des. Jangan revert 7b196a6 / commit 11-19..20 / rating Organization (gugur dengan bukti, §1).
5. Setelah proyek 1 diukur: proyek 2 (feed Things to Do + pelacakan pembelian). Petunjuk: URL utm `gttd_spotinga` sudah muncul (14 impresi, posisi 1–7,
   tidak ada sejak 11-27) dan `gbp_activities` adalah tautan panel Business Profile pada kueri brand.
6. Branch sesi: `claude/jolly-edison-029h0o` (kedua repo) dimulai ulang dari main/live; commit handoff ini belum di main —
   gabungkan dengan perubahan berikutnya, jangan merge sendirian (merge = deploy penuh).

## 6. Langkah 2 selesai (kohort query+page, 2026-12-07, ditinjau 3 skeptik)
Hasil di `state/qa/gsc-2026-12-07-cohort.json` → `findings` R1–R5. Ringkas:
- Klik B (0,50/hari) = dasar Agu–Okt (0,67/hari, P≈0,34). **November adalah lonjakan**, bukan dasar yang hilang.
- Posisi turun nyata di seluruh keluarga tour, Bali **dan** Surabaya (9 → 20–38 sejak 11-28). Klaim §5.2 "yang tidak turun semuanya Surabaya" gugur.
- 20 dari 24 klik A berasal dari kueri anonim; kueri kepala yang tampil stabil/naik tapi tidak pernah membawa klik.
- Pengenceran vs pemeringkatan ulang tidak bisa dipisahkan dari GSC; urutan waktu from-bali condong ke pemeringkatan ulang.
Tindak lanjut: ukuran 16 Des / 30 Des menilai **posisi** keluarga tour vs kontrol `/travel-guide`, bukan klik.
