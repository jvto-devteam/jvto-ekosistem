# 3d2n-round-trip-name: nama paket 3D2N pulang-pergi Surabaya tidak memuat "Round Trip"

Status: KE-PEMILIK
Ditemukan: 2026-12-08, sesi P0 gap (prompt "P0 architecture")
Repo: ekosistem

## Bukti [terukur]
- Produksi 2026-12-08: H1/title `/tours/from-surabaya/bromo-madakaripura-ijen-3d2n` = "3 Day Bromo, Madakaripura & Ijen Overland from Surabaya to Bali";
  `/tours/from-surabaya/ijen-bromo-madakaripura-3d2n` = "3 Day Ijen, Bromo & Madakaripura Waterfall Discovery from Surabaya".
- Pembeda sudah ada di teks: `answerFirst` paket kedua dibuka "Round-trip private tour ... ending in Surabaya", meta description "round trip from Surabaya".
- H1 dan title = `name` kontrak. `tour-contract-single-home.test.mjs:147` melarang `seoTitle` berbeda dari `name`, jadi tidak ada jalan "ubah title saja".
- `git grep -l -F "3 Day Ijen, Bromo & Madakaripura Waterfall Discovery from Surabaya"` = 30 berkas sumber, termasuk
  `reviews.json` (`packageName`, dasar atribusi ulasan ke paket), `booking-records.json`, `crew-assignment-records.json`,
  `package-index.json`, 10 profil kru, 4 pilar destinasi.

## Kenapa tidak dikerjakan langsung
Syarat jalur A gagal: ini identitas produk. Nama yang sama dipakai backoffice dan catatan booking lama (riwayat, tidak boleh ditulis ulang),
dan atribusi ulasan mencocokkan nama paket. Mengganti nama di kontrak saja membuat kontrak dan riwayat berbeda nama.

## Rekomendasi
Biarkan nama. Pasangan ini sudah berbeda di title ("Overland ... to Bali" lawan "... from Surabaya") dan di kalimat pembuka.
Risiko bila rekomendasi salah: dua halaman tetap bersaing untuk "3 day bromo ijen from surabaya"; ukur di GSC sesudah 2026-12-16.

## Bila pemilik tetap ingin ganti nama
Nama usul: "3 Day Ijen, Bromo & Madakaripura Round Trip from Surabaya".
1. Ganti di backoffice dulu (sumber nama booking).
2. Di ekosistem: kontrak (`name`, `lastReviewed`), `package-index.json`, `reviews.json` `packageName`, `crew-reviews.json`, `people.json`,
   10 `why-jvto/our-team-*.source.json`, 4 `destination-knowledge/*.content.json`, `ijen-health-screening.source.json`,
   `health-requirements/*`. Catatan booking/operasi (core 3 dan 4) TIDAK diubah: itu riwayat.
3. jvto-web `next.config.ts:311` (komentar) saja.
4. render, `npm run preflight`, `npm run audit:tours` di web.
