# Handoff 2026-10-23: mulai sesi baru dari sini

Baca file ini dulu, lalu `state/handoff-2026-10-22-crossrepo-gates.md` (riwayat) dan `state/ai-visibility/README.md` (cara mengukur). Semua pekerjaan kode sudah di-push (EKO `55ed2dfe`, WEB `830e09ad`); satu-satunya commit lokal yang belum di-push adalah catatan serah terima ini. Berkas keluaran render yang hanya berubah cap waktu sengaja tidak di-commit.

## Sudah live dan terukur
Crawl 331 halaman: 0 `@id` menggantung, 0 pelanggaran schema.org. Homepage 45/51 hash bukti; tur 17/17 `publisher` + dokumen ber-hash; travel-guide 12/12 dan policy 4/4 mengutip dokumen; halaman /verify-jvto/* menyatakan semua berkas yang mereka tampilkan; destinasi memuat tipe + `sameAs`; FAQ deposit di semua tur. Keterjangkauan bukti live 30/30 pertanyaan (`node scripts/ai-visibility.mjs --live`).

## Selesai di akhir sesi 2026-10-23 (jangan diulang)
- Fakta basi di FAQ tur (level Bromo bertanggal, koordinat Ijen lama, tinggi puncak tanpa sumber) sudah diganti di 17 kontrak dan live; penjaga `no-volatile-facts.test.mjs` ada di rantai tes CI.
- Homepage lolos validator.schema.org (0 kesalahan, 0 peringatan): daftar tur `["ItemList","OfferCatalog"]` di `mainEntity`, `medicalSpecialty` = `https://schema.org/PrimaryCare`, `usageInfo` = CreativeWork. Gerbang kosakata menolak teks bebas di properti enumerasi/CreativeWork; `npm run check:live-jsonld` (crawl --strict) dijalankan oleh `verify:jvto --live`.
- Cara cek ulang validator: validator.schema.org -> "Jalankan pengujian baru" -> isi URL -> tombol Jalankan, lalu tombol play (hash di URL saja tidak menjalankan ulang).
- Deploy VPS kadang gagal "SSH timeout :22" atau 502 sesaat saat restart: ulangi dengan `gh run rerun <id>`, bukan masalah kode.

## Pekerjaan pertama sesi baru (satu tugas, sampai live)
**Hapus `FALLBACK_*` di jvto-web** (16 konstanta, daftar di `jvto-web/scripts/no-new-fallback.test.ts`; ~40 titik di `src/lib/schemas/entityGraph.ts`, `buildVerifySchemas.ts`, `buildDestinationsSchemas.ts`, halaman destinasi/tur). Permintaan pemilik: tampilan live tidak boleh punya hardcode atau data ganda; semua mengacu ke EKO. Cara: per konstanta, cek apakah EKO sudah memuat nilainya (`entity-graph-schema-facts.json`, `destination-knowledge/*.content.json`, `organization.json`); bila belum, tambahkan dulu ke EKO; web membaca dari EKO dan merender kosong bila hilang (`web-renders-never-authors`); hapus barisnya dari BASELINE tes; tes merah dulu; verifikasi di HTML live dan `npm run check:live-jsonld`.

## Sesudah itu (urut)
1. Lead time minimum 24 jam di halaman tur: nilainya `pickup_coverage.min_lead_time_hours` per kontrak (sama di 17 tur); web masih mengetik default 24 di `tourPackageDetail.ts:203`.
2. Ulangi pengukuran (`state/ai-visibility/README.md`) 4-8 minggu setelah deploy terakhir.

## Butuh pemilik
- Samakan profil pihak ketiga: TripAdvisor / Trustpilot / listing pariwisata menyebut "didirikan 2016", "berbasis di Surabaya", dan NIB 0220001393513 (situs: 2015, Bondowoso, NIB 1102230032918).
- Link berita SE.35 (TIMES Indonesia, detikJatim, Liputan6), link artikel Radar 2021-05-27, pindaian 6 KTA kru, Wikidata Papuma.
- Hapus secret `TINA_TOKEN` dan `NEXT_PUBLIC_TINA_CLIENT_ID`.
- Draf ringkas FAQ/teks tidak boleh mengarang; fakta yang tidak ada di sumber menjadi slot terbuka.

## Aturan kerja yang berlaku (dari pemilik, sesi ini)
Satu tugas sampai selesai dan terverifikasi live, bukan potongan kecil. Ukur dulu, tes merah di keluaran lama, perbaiki di SUMBER, hapus yang digantikan, lalu verifikasi di situs live. Commit path eksplisit isi berubah (`scratchpad/classify.mjs` membandingkan JSON tanpa `generated_at`), push hanya atas persetujuan: fetch + `gh run list`, EKO dulu, tunggu CI + `curl -sI`, baru WEB, lalu crawl (`node scripts/crawl-live-jsonld.mjs --out=...`).
