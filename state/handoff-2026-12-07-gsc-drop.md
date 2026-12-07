# Handoff 2026-12-07 — Proyek 1: penurunan klik Google sejak 26 Nov

Baca berkas ini pertama, lalu `state/PRIORITIES.md`, `state/owner-preferences.md`, dan
`state/qa/gsc-2026-12-07-before.json` (angka "sebelum" dari produksi).

## 1. Keputusan pemilik 2026-12-07 (dicatat juga di `goals.json` → `three-projects-sequence-2026-12-07`)
Tiga proyek berurutan:
1. Penurunan klik Google sejak 26 Nov 2026 (klik ~7,7 → 5,8/hari, posisi ~8 → 13): cari penyebab, perbaiki, laporkan sebelum → sesudah.
2. Daftarkan feed Things to Do + perbaiki pelacakan pembelian.
3. Halaman paket menang di pencarian "... tour".

Folder Drive `1GxZ1AreJnxQNqIFFf5dpuTmu-F1ktA13` = **arah, bukan harga mati** (jalur `pnpm`, `@jvto/ssot`,
`data/*.json` di sana tidak ada di repo). **Batas: tanya pemilik hanya sebelum tayang ke produksi**
(merge ke `main` ekosistem / `live` jvto-web).

## 2. Diagnosis (GSC produksi, diukur 2026-12-07)
| Faktor | Bukti | Bagian penurunan |
|---|---|---|
| Musiman | 2025 jendela kalender sama: 8,9 → 7,3 klik/hari (−18%) di posisi stabil | ±setengah dari −36% |
| Core update Nov 2026 (10–24 Nov) | anak tangga 1 (19–21 Nov) homepage 6–8 → 12–18, PDP 9–11 → 13–15 | ekor update |
| Campuran impresi Indonesia | impresi ID/hari 169 → 298, CTR 2,2% → 0,7%; homepage muncul untuk "paket wisata"/"travel X Y" di posisi 70–146 | menarik rata-rata posisi turun, bukan kehilangan peringkat |
| Kueri pembeli like-for-like | "east java tour from bali" 11,7 → 10,0; "bromo ijen tour from bali" 10,6 → 6,4; "java tour" 11,3 → 9,7 | **stabil/membaik** |

Hipotesis: H4 (canonical twin) **GAGAL** (canonical Google = canonical kita di 6 URL); CWV bukan penyebab;
H3 (271 permalink review → 11 arsip) **terbuka**; H5 CTR brand "java volcano tour" 29% → 9% di posisi 1,9.

## 3. Yang terbuka
- Putuskan perbaikan per hipotesis (H3, H5) dengan bukti; kerja di branch `claude/bold-tesla-h4huua` kedua repo.
- Pengukuran ulang terjadwal sudah ada: 16 Des (`trig_01H7VYakYUkuhF5YMgM7iJc2`) dan 30 Des (`trig_018ZhAhEEmvJNsuz7yztApM2`).
  Efek batch judul 12-02 belum terukur; jangan ubah judul yang sama lagi sebelum 16 Des (churn).

## 4. Verifikasi
Ukur ulang dengan `gsc_search_analytics` (dimensi query+page, filter negara ≠ IDN) pada pasangan yang sama di
`state/qa/gsc-2026-12-07-before.json`; `DONE` hanya dari data produksi ≥14 hari setelah perbaikan tayang.

## 5. SESI BERIKUTNYA (ditutup pemilik 2026-12-07)
- Branch kerja: `claude/bold-tesla-h4huua` (ekosistem), PR terbuka jvto-devteam/jvto-ekosistem#83 — hanya `state/`,
  `test:schema` lulus, satu temuan Codex (halaman per pasangan baseline) sudah diperbaiki di `d0999405` dan thread-nya ditutup.
  **Jangan merge sendirian** (merge `main` = deploy penuh): gabungkan dengan perbaikan proyek 1, tanya pemilik dulu.
- Belum ada perubahan di jvto-web; item `STATUS.yaml` `GSC_CLICK_DROP_2026_11_26` belum dibuat (buat di commit web pertama).
- Langkah berikut, urut:
  1. H3: hitung tautan masuk ke tiap PDP sebelum (`7b196a6^`, 271 permalink) vs sekarang (11 arsip + `TourGuestReviews`);
     bila turun, tambahkan tautan review → PDP dengan anchor nama tour dari `packageAttribution`.
  2. H5: cek SERP "java volcano tour" (siapa mengambil klik di posisi 1–2; `/why-jvto/reviews` ikut tampil).
  3. Jangan ubah title/description yang diubah batch 12-02 sebelum ukur ulang 16 Des.
- Izin `mcp__JVTO_GOOGLE` di `~/.claude/settings.json` hanya berlaku di container sesi ini; sesi cloud baru tidak membawanya.
