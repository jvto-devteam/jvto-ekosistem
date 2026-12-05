# Fix siap jalan: temuan blueprint Forensic Digital Trust Fortress (2026-12-05)

Acuan lengkap: `docs/research/2026-12-05-blueprint-forensic-trust-fortress.md`. Semua diukur 2026-12-05 di produksi.
Push/deploy tetap gerbang pemilik; deploy ekosistem dan jvto-web tidak berdekatan.

## F1. Google Maps sebagai platform ulasan utama (ekosistem)
- Temuan: `1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json` menandai Trustpilot
  (63 ulasan) `isPrimary: true`, Google Maps (206) `false`. Bertentangan dengan keputusan "Google Maps-only public rating"
  (`copy-authored-in-ekosistem`, `org-rating-removed`).
- Perbaikan: tukar `isPrimary`; cari pembaca field itu dengan parsing import, bukan grep (CLAUDE.md), lalu render ulang.
- Verifikasi: `npm run test:schema`, `npm run test:review-schema`; tampilan rating di beranda tetap Google Maps.
- Urungkan: revert commit.

## F2. Organization penuh dan hash di /verify-jvto (jvto-web + ekosistem)
- Temuan: `jvto-web/src/components/seo/PageJsonLdCombined.tsx` (baris 185, 244) memangkas Organization menjadi rujukan
  di semua rute selain `/`; `/verify-jvto` tanpa `hasCredential`. 0 string SHA-256 64-hex tampil di DOM halaman itu.
- Perbaikan: izinkan node Organization penuh di keluarga `/verify-jvto` (daftar rute eksplisit); render hash dari
  `verify-jvto-assets-inventory.json` di tabel bukti.
- Verifikasi: JSON-LD live `/verify-jvto` memuat `hasCredential`; ≥1 hash 64-hex di teks tampak; halaman kontrol
  `/destinations/ijen-crater` tetap rujukan.
- Urungkan: revert commit jvto-web.

## F3. Lima field lisensi pada setiap ImageObject (ekosistem + jvto-web)
- Temuan: ImageObject tanpa `creator`/`creditText`/`copyrightNotice`/`license`/`acquireLicensePage`: `/` 43/43,
  `/verify-jvto` 43/43, `/travel-guide/ijen-health-screening` 17/50, `/destinations/ijen-crater` 8/98.
- Perbaikan: lengkapi di emitter, `license` → `/policy/image-license`; tambah GATE-IMG dengan tes penyuntik cacat.
- Verifikasi: sapuan JSON-LD 72 rute berhalaman: 0 ImageObject tanpa lima field.
- Urungkan: revert.

## F4. Kebocoran indeks: redirect /packages dan berkas bukti (jvto-web)
- Temuan: `/packages/surabaya/3d2n/1` (179 imp) dan `/2` (159 imp) 301 ke `/tours`, bukan PDP setara; 9 PDF bukti
  (`/legal/*`, `/screening/*`) 200 tanpa `X-Robots-Tag` dan muncul sebagai hasil lepas (GSC 90 hari).
- Perbaikan: arahkan redirect ke PDP 3D2N yang setara (tentukan dari arsip `archive/package-data-snapshot`);
  `X-Robots-Tag: noindex` untuk PDF bukti **setelah keputusan pemilik** (blueprint bab 13 no. 4), halaman HTML bukti tetap
  diindeks.
- Verifikasi: `curl -sI` menunjukkan 301 ke PDP dan header noindex pada PDF; GSC 90 hari berikutnya.
- Urungkan: revert.

## F5. Kontradiksi rute dan status akses di pilar Ijen (ekosistem)
- Temuan: halaman live memuat 3 km / 6 km / 9 km, 1.800 vs 1.872 m, 2.386 vs 2.379 m, 01:00 vs 02:00,
  "Fully accessible" (dasar kawah dilarang SE.2047), 600°C tanpa sumber; Geopark tidak disebut.
- Perbaikan: rekord `route-profiles` dan `access-status` (blueprint bab 4) menjadi satu-satunya sumber angka; prosa
  merujuk rekord. Tidak menyalin angka AllTrails atas angka JVTO.
- Verifikasi: `npm run check:single-home`, `test:schema`, `verify-live-parity` setelah deploy; grep teks live tidak lagi
  memuat pasangan angka yang bertentangan.
- Urungkan: revert.

## F6. Label KBLI di halaman legal (ekosistem)
- Temuan: `verify-jvto-pages/legal.source.json` menyebut KBLI 79911 "Tour Operator"; NIB menulis "Jasa Informasi
  Pariwisata". KBLI 62019 di NIB tidak tercantum.
- Perbaikan: samakan label dengan NIB; tambahkan 62019.
- Verifikasi: render + `test:schema`. Urungkan: revert.
