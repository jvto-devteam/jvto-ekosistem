# Handoff 2026-12-08 (sesi P0 gap): prompt "P0 architecture" diukur terhadap produksi

Pemilik mengirim prompt P0 (P0-01..04) dan dokumen Drive "Matriks Prioritas Eksekusi" (id `1wDmdZRGX2lxRjLi_L2w5sfigb4FxOnTf`).
Keduanya ditulis dari potret audit lama. Hasil ukur: hampir semuanya sudah tayang lewat audit pack 2026-12-08
(ekosistem #87, web #257 dan #258). Sesi ini menutup status dua pekerjaan itu dan mengerjakan sisa celahnya.

## Keadaan
| Repo | Cabang | Basis | Isi |
|---|---|---|---|
| jvto-ekosistem | `claude/upbeat-knuth-2sgibd` | `main` 3186449f | 3 perubahan sumber + render + 2 fix-ready + handoff ini |
| jvto-web | `claude/upbeat-knuth-2sgibd` | `live` 8b1496a | `scripts/verify-p0.mjs`, `infra/subdomain-redirects.conf`, STATUS.yaml |

## Ditutup dengan bukti produksi (STATUS.yaml web)
- `AUDIT_PACK_2026_12_08` DONE: `verify:live --sitemap` 82/82; `validate:review-pages` 269/269 (34 tanpa Review by design);
  `verify-p0` 24 redirect satu lompatan + 13 halaman lulus.
- `ID_LOCALE_REMOVED_2026_12_08` DONE: 4 URL `/id/` 301 satu lompatan, 0 `/id/` di sitemap (82 URL), 0 `hreflang=id` di 4 halaman.

## Dikerjakan (bukti LOKAL = IN_PROGRESS, `P0_GAP_2026_12_08`)
| Perubahan | Berkas sumber | Lokal sebelum → sesudah |
|---|---|---|
| Tabel "At a glance" di kebijakan booking (isi dari section kebijakan itu sendiri) | `policies/booking-payment-cancellation.source.json` (section `at-a-glance`) | tabel 0 → 1 |
| Deskripsi hub `/policy` | `policies/index.source.json` `meta.description` | "Read 3" → "Read 4 … image licence" |
| `Article` di 6 panduan (sebelumnya hanya 2 panduan logistik) | `travel-guide/{best-time-to-visit,booking-information,ijen-health-screening,packing-and-fitness,safety-on-tours,weather-and-closures}.source.json` `schemaTypes` | Article 0 → 1 |
Kontrol tidak berubah: `/policy/privacy`, `/travel-guide/faq`, PDP `bromo-madakaripura-ijen-3d2n`. Rute tetap 339.
`npm run preflight` lulus; web: tsc 0, build 0, validate, test:guards, test:redirects, test:stale, audit:ecosystem-visible-content exit 0.

## Menunggu pemilik
1. Merge PR ekosistem ke `main` (tayang). Tidak ada perubahan web yang wajib menyertainya (tabel memakai markdown yang sudah dirender).
2. Merge PR web ke `live` (alat ukur + berkas infra + status; tidak mengubah tampilan). Jangan berdekatan dengan deploy ekosistem.
3. `state/fix-ready/2026-12-08-tumpak-sewu-logistics-thin.md`: draf section jadwal (408 kata kini), butuh persetujuan teks.
4. `state/fix-ready/2026-12-08-3d2n-round-trip-name.md`: ganti nama paket menyentuh 30 berkas sumber; rekomendasi: biarkan.
5. DNS: `help.` tanpa catatan DNS, `mail.` di 153.92.9.37 (bukan VPS situs). Aturan siap tempel: jvto-web `infra/subdomain-redirects.conf`.

## Sesudah PR ekosistem tayang (baru boleh DONE)
```bash
cd /home/user/jvto-web && npm run verify:p0 && npm run verify:live -- --sitemap
# ukuran pembeda di produksi: tabel /policy/booking-payment-cancellation 0 -> 1; deskripsi /policy "Read 4";
# Article di /travel-guide/safety-on-tours 0 -> 1; kontrol /policy/privacy tetap.
npm run status:set -- P0_GAP_2026_12_08 DONE "<apa diukur, nilai, kapan>"
```

## Permintaan prompt yang sengaja tidak dikerjakan (keputusan pemilik atau data repo menang)
- `src/data/ssot-constants.ts` di web: SSOT adalah ekosistem (`web-renders-never-authors`).
- Stempel "Version: 2026-12-10 (v5.1)": tidak ada v5.1 di repo; booking memakai "Last reviewed 2026-08-11" (keputusan 2026-12-08).
- Six Questions hanya di `/verify-jvto` dan buang SHA-256 dari PDP/why-jvto/panduan: keputusan C dan aturan utama bukti.
- `/destinations/ijen-crater` maksimal 8 H2 (kini 30): keputusan F, 22 blok jawaban tetap.
- `/entity` 301 (halaman hidup); tujuan `bromo-vs-ijen-comparison` dan `2d1n` mengikuti persetujuan pemilik 2026-12-08;
  `/tours/destination/bromo` dan `/tours/2-day-…` sengaja 410.
- Angka dokumen (Trustpilot 4.5/61, AHU 2023-02-10, kode pos 68211) tidak dipakai; repo: 4.8/63, 2023-02-08, 68214.

## Jebakan sesi ini
- `tour-contract-single-home.test.mjs:147` melarang `seoTitle` berbeda dari `name`: title PDP tidak bisa diubah tanpa ganti nama produk.
- Jumlah kata lewat `fetch` (teks HTML) lebih besar dari jumlah kata `main` lewat Playwright; bandingkan hanya ukuran sejenis.
