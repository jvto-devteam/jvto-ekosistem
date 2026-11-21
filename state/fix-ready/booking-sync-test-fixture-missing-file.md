# booking-sync-test-fixture-missing-file: `npm run test:booking-sync` merah di HEAD

Status: DITUTUP (pemilik 2026-11-22: data booking, tidak terkait website, jangan dikerjakan. Tes hanya dipanggil `sync-booking-data.yml` yang sudah dimatikan; CI deploy tidak menjalankannya. Buka lagi hanya bila sync booking dihidupkan.)
Ditemukan: 2026-11-21, sesi hapus nomor kru
Repo: ekosistem

## Bukti [terukur]
Worktree bersih di HEAD `bc91d9b6`: `npm run test:booking-sync` exit 1. `manifest.test.mjs` dan `fetch.test.mjs` lulus; tes berikutnya di rantai (`sync-booking-data.test.mjs` atau sesudahnya) gagal `ENOENT ... booking-sync-test-<rand>/1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json`: salinan pohon sementara tidak menyertakan berkas yang kini dibaca oleh kode yang dijalankan sync (dugaan: generator yang mulai membaca inventaris setelah fixture ditulis).

## Dampak ke pembaca atau AI
Tidak ada. Workflow booking-sync DIMATIKAN (keputusan `booking-sync-disabled`), CI deploy tidak menjalankan `test:booking-sync`. Risiko: penjaga sync buta bila sync dihidupkan lagi.

## Perbaikan (siap tempel)
1. Jalankan `node scripts/test/booking-sync/sync-booking-data.test.mjs` sendiri untuk memastikan tes mana yang gagal.
2. Di fixture tes itu (fungsi yang menyalin pohon ke direktori sementara), tambahkan `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json` ke daftar berkas yang disalin, atau suntikkan pembacanya bila modul mendukung I/O injeksi (Idiom A di `scripts/CLAUDE.md`).

## Verifikasi
`npm run test:booking-sync` exit 0; `npm run test:schema` tetap hijau.

## Undo
`git revert`.

## Gerbang
Tidak ada di luar push `main` biasa; tumpangkan ke commit ekosistem berikutnya.
