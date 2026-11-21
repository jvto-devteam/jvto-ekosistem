# orphan-data-files-no-reader: 35 berkas data tanpa pembaca domain; satu terbaca publik

Status: SELESAI (2026-11-22, izin pemilik: 34 berkas dipindah ke `archive/orphan-copies-2026-11-22/`)
Ditemukan: 2026-11-21, sesi konteks dasar bagian 1 (peta keluarga halaman)
Repo: ekosistem

## Bukti [terukur, dua metode: cari nama di semua tipe berkas kedua repo + baca kode readdir/glob dan allowlist server]
- Tidak ada pembaca domain di kedua repo untuk: `1-knowledge-and-evidence-core/destination-knowledge/destination-activity-profiles.json`, 17 `2-product-and-commercial-core/routes-and-itineraries/tours__*.itinerary.json`, 17 `2-product-and-commercial-core/pricing-rules/tours__*.pricing.json`. Hanya disentuh penjelajah umum (`data-exposure-registry`, `audit-data-hygiene`, provenance `--pool-all`) dan field `*_ref` di kontrak yang tidak pernah didereferensi.
- Semua readdir di `destination-knowledge` menyaring `.content.json`; di core 2 menyaring `.product-contract.json`; web membaca `<slug>.content.json` dan `*.product-contract.json` saja.
- `server.mjs:89`: wildcard allowlist `/api/file` mencakup `destination-knowledge/*.json`, jadi `destination-activity-profiles.json` bisa diambil publik walau tak ada pembaca.
- Judul hari di 17 `*.itinerary.json` sama dengan `itineraryDays` kontrak (salinan); bentuk `*.pricing.json` berbeda dari tier kontrak, belum dibandingkan bermakna.

## Dampak ke pembaca atau AI
Tidak tampil. Risiko: salinan yang menua diam-diam (dua rumah untuk itinerary dan harga) dan sesi berikutnya menyunting berkas yang tidak dibaca siapa pun.

## Perbaikan (siap tempel)
1. Bandingkan isi (bukan hapus): skrip satu kali yang, per tur, membandingkan `*.itinerary.json` vs `itineraryDays` dan `*.pricing.json` vs tier kontrak, dan per destinasi membandingkan `destination-activity-profiles.json` vs `content.json` `pdpModule`/aktivitas. Keluaran: daftar nilai yang HANYA ada di berkas yatim.
2. Nilai unik yang ditemukan (aturan pemilik: anyam semua bukti, jangan buang) dipindah ke rumah yang dibaca (kontrak atau `content.json`) lewat sesi konten biasa, dengan render + tes.
3. Setelah tidak ada nilai unik: pindahkan berkas yatim ke `archive/` atau hapus, dan sempitkan `server.mjs:89` ke `*.content.json`. **Penghapusan/pemindahan massal butuh izin eksplisit pemilik.**

## Verifikasi
Langkah 1 menghasilkan angka nilai unik per berkas. Setelah 3: `npm run test:schema`, `node scripts/test/server-file-access.test.mjs`, `GET /api/file?path=1-knowledge-and-evidence-core/destination-knowledge/destination-activity-profiles.json` -> 403/404. Kontrol: `/destinations/mount-bromo` dan satu PDP tidak berubah.

## Undo
`git revert`; berkas kembali dari riwayat atau `archive/`.

## Gerbang
Langkah 3 = penghapusan data + ubah server: izin pemilik, lalu push `main` (deploy penuh).

## Hasil 2026-11-22 [terukur]
- Langkah 1: 17 `*.pricing.json` = 0 nilai unik vs kontrak (salinan murni). 17 `*.itinerary.json` = 14 nilai berbeda, semuanya ringkasan hari versi LAMA (kontrak disunting 2026-11-20, mis. "works best" -> "works"; berkas yatim terakhir disentuh 2026-10-14): basi, bukan bukti baru. Tidak ada yang perlu dianyam (langkah 2 nihil).
- `destination-activity-profiles.json`: 107 nilai unik, isinya data operasional internal (biaya jeep 700000/840000 per jeep, jendela waktu, rujukan backoffice), bukan teks publik. Live `/api/file` membalas 200 = biaya internal terbuka. Diperbaiki lokal: `server.mjs` allowlist destination-knowledge kini hanya `*.content.json`; `server-file-access.test.mjs` menambah 3 jalur wajib 403 (merah dulu, lalu hijau). Tayang setelah push `main`.
- Sisa (gerbang pemilik, penghapusan data): pindahkan 34 berkas pricing/itinerary yatim ke `archive/` dan hapus `*_ref` di kontrak yang menunjuk ke sana. activity-profiles TETAP (data ops, kini tertutup).
- 2026-11-22 dikerjakan atas "ya" pemilik: 34 berkas `git mv` ke `archive/orphan-copies-2026-11-22/` (+ README), `pricing_rule_ref`/`itinerary_ref` di 17 kontrak menunjuk ke arsip, aturan basi di `data-exposure-registry.json` dibuang. `test:review-schema && test:schema` exit 0.
