# Handoff 2026-12-08 (sesi PR-W): audit pack 2026-12-08, fase 2 web

Lanjutan `state/handoff-2026-12-08-audit-pack.md` (ada di cabang PR-E). Sesi ini menyiapkan PR-W sebelum PR-E di-merge.

## Status PR (cek ulang dengan gh api sebelum bertindak)

| PR | Cabang | Status saat sesi ditutup |
|---|---|---|
| jvto-devteam/jvto-ekosistem#87 (PR-E) | `claude/funny-cerf-xomuc8` → `main` | Terbuka, mergeable clean, cek "audit" hijau. Sudah memuat #88 (label `documentCardLabels.document`) dan #89 (`deploy-vps.yml` CMS route 55 → 53, render lokal = 53 + 269 ulasan + 17 PDP). |
| jvto-devteam/jvto-web#257 (PR-W) | `claude/epic-galileo-oi71vp` → `live` | Terbuka. W01–W13 + W07b. Codex: tanpa temuan. `guards / guards` merah karena `guards.yml` membaca ekosistem `main` (masih 11 panduan); sudah dijelaskan di komentar PR. |

## Keputusan pemilik di sesi ini
- Lima 301 ke halaman induk disetujui (2026-12-08): `bromo-vs-ijen-comparison` → `/travel-guide`, `finish-in-bali` → `/tours/from-surabaya`, `/tours/from-surabaya/2d1n` → hub, `/experiences/*` → `/tours`. Dicatat di jvto-web `STATUS.yaml` `AUDIT_PACK_2026_12_08`.
- Pemilik minta #88 dan deploy-count.patch masuk PR-E: selesai (#88, #89 merged ke cabang PR-E).

## Langkah berikutnya (urut, jangan berdekatan: satu VPS)
1. Pemilik: merge PR-E #87 ke `main` (= deploy produksi ekosistem). Tunggu `deploy-vps.yml` hijau, termasuk revalidasi dan `verify-live-parity`.
2. Jalankan ulang job `guards` di jvto-web#257 (`gh api -X POST repos/jvto-devteam/jvto-web/actions/runs/<run_id>/rerun-failed-jobs`); harus hijau.
3. Pemilik: merge PR-W #257 ke `live`. Tunggu `deploy.yml` hijau.
4. Bukti live (baru boleh DONE): sapuan `npm run verify:live -- --sitemap`; 301 dua panduan + 7 legacy + 5 induk; footer tiles hanya di `/verify-jvto/*` dan `/contact`; tabel dokumen di 5 halaman verify; kapsul rujukan di PDP Ijen; `npm run validate:review-pages` (269, 34 tanpa Review by design). Lalu `npm run status:set -- AUDIT_PACK_2026_12_08 DONE "<apa diukur, nilai, kapan>"`.

## Bukti lokal yang sudah ada (build dengan data PR-E)
validate, test:guards, test:stale, test:redirects, tsc, build: lulus. 13 rute 200, redirect benar. Parity lokal 64/64. Review pages 269/269. Jalur schema cadangan (`JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9`): tanpa Event, tanpa Review di Person, tanpa rating. Review adversarial: tanpa temuan pemblokir.

## Parkir (catat, tidak mendesak)
- E15 memberi nama `#destination-index` untuk daftar destinasi; web memakai `#destination-list`. Tidak merusak.
- Tes design-kit gagal sejak sebelum pekerjaan ini.
- Pengaman G3 kecil dari review: FooterTrust tanpa strip = tiles di semua rute; DestinationsHub H1 kosong bila heading dan title hilang; Navbar mobile membaca `trustCompact[1]` berdasarkan posisi. Data saat ini lengkap.
