# Handoff 2026-10-23: mulai sesi baru dari sini

Baca file ini dulu, lalu `state/handoff-2026-10-22-crossrepo-gates.md` (riwayat) dan `state/ai-visibility/README.md` (cara mengukur). Kedua repo sinkron dengan remote pada akhir sesi (EKO `c81cbfd8`, WEB `79ddc4a4`); satu-satunya yang belum di-commit adalah berkas ini.

## Sudah live dan terukur
Crawl 331 halaman: 0 `@id` menggantung, 0 pelanggaran schema.org. Homepage 45/51 hash bukti; tur 17/17 `publisher` + dokumen ber-hash; travel-guide 12/12 dan policy 4/4 mengutip dokumen; halaman /verify-jvto/* menyatakan semua berkas yang mereka tampilkan; destinasi memuat tipe + `sameAs`; FAQ deposit di semua tur. Keterjangkauan bukti live 30/30 pertanyaan (`node scripts/ai-visibility.mjs --live`).

## Pekerjaan pertama sesi baru (satu tugas, selesaikan sampai live)
**Fakta basi di FAQ tur yang dibaca pengunjung** (ditemukan di HTML live `/tours/from-bali/bromo-ijen-3d2n`; tes penjaga `no-dated-volcano-status.test.mjs` hanya mencari "As of 20xx", jadi lolos):
1. FAQ "Is it still safe to visit Mount Bromo at Level II Waspada?" dan "Can I approach the Bromo crater rim?" (memuat "Level II Waspada ... in effect from 2026-05-16", zona 1 km). Ganti dengan jawaban tahan lama yang menunjuk `/ops/volcanic-status.json`, seperti yang sudah dilakukan pada FAQ "current volcanic activity status".
2. FAQ "Where is Kawah Ijen located?": koordinat 8.058° S, 114.242° E, padahal sumber destinasi sudah -8.0635, 114.2362.
3. FAQ "What is the altitude of Kawah Ijen?": "summit 2,799 m, rim ~2,386 m": cocokkan dengan `destination-knowledge/ijen-crater.content.json` (rim 2386).
Langkah: `grep -rn` kalimat itu di `1-knowledge-and-evidence-core` dan `2-product-and-commercial-core` (cari sumbernya dulu: kontrak `faqs[]` atau `destination-knowledge/*.content.json`/faq destinasi, bukan menebak) -> ganti di SATU sumber -> perluas tes penjaga (pola "Level I/II/III/IV" bertanggal; koordinat/elevasi FAQ harus sama dengan sumber destinasi; merah dulu) -> `npm run render:web-content && npm run render:llms` -> `node scripts/verify-jvto.mjs` -> web `npx tsc --noEmit -p .`.

## Sesudah itu (urut)
1. Lead time minimum 24 jam di halaman tur: nilainya `pickup_coverage.min_lead_time_hours` per kontrak (sama di 17 tur); web masih mengetik default 24 di `tourPackageDetail.ts:203`.
2. `FALLBACK_*` di web (16 konstanta, daftar di `jvto-web/scripts/no-new-fallback.test.ts`, hanya boleh menyusut).
3. Ulangi pengukuran (`state/ai-visibility/README.md`) 4-8 minggu setelah deploy terakhir.

## Butuh pemilik
- Samakan profil pihak ketiga: TripAdvisor / Trustpilot / listing pariwisata menyebut "didirikan 2016", "berbasis di Surabaya", dan NIB 0220001393513 (situs: 2015, Bondowoso, NIB 1102230032918).
- Link berita SE.35 (TIMES Indonesia, detikJatim, Liputan6), link artikel Radar 2021-05-27, pindaian 6 KTA kru, Wikidata Papuma.
- Hapus secret `TINA_TOKEN` dan `NEXT_PUBLIC_TINA_CLIENT_ID`.
- Draf ringkas FAQ/teks tidak boleh mengarang; fakta yang tidak ada di sumber menjadi slot terbuka.

## Aturan kerja yang berlaku (dari pemilik, sesi ini)
Satu tugas sampai selesai dan terverifikasi live, bukan potongan kecil. Ukur dulu, tes merah di keluaran lama, perbaiki di SUMBER, hapus yang digantikan, lalu verifikasi di situs live. Commit path eksplisit isi berubah (`scratchpad/classify.mjs` membandingkan JSON tanpa `generated_at`), push hanya atas persetujuan: fetch + `gh run list`, EKO dulu, tunggu CI + `curl -sI`, baru WEB, lalu crawl (`node scripts/crawl-live-jsonld.mjs --out=...`).
