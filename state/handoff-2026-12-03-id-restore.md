# Handoff 2026-12-03: versi bahasa Indonesia dikembalikan

Baca ini dulu sesudah compact. Aturan kerja pemilik tetap sama dengan `state/handoff-2026-12-02-buyer-batch.md` (bahasa awam, simulasi dulu, satu batch satu persetujuan).

## Keputusan
- Pemilik 2026-12-03: "oke kita fokus pada mengembalikan versi ID", lalu "setuju batch" setelah melihat simulasi https://claude.ai/artifact/PfYP2tK9hk7vnM8y4zCddY.
- `goals.json` `id-locale-restored` menggantikan `no-indonesian-locale` (riwayat tetap disimpan).
- Yang kembali hanya 8 halaman yang sama seperti sebelum 1 Des: `/id/destinations/{ijen-crater,mount-bromo,tumpak-sewu-waterfall,madakaripura-waterfall,papuma-beach}`, `/id/travel-guide/ijen-health-screening`, `/id/tours/{from-bali,from-surabaya}`. Bahasa Jerman dan halaman Singapura belum diputuskan.

## Cara pengembaliannya
- Ekosistem: revert 84fd6b9 (#62). Konflik hanya di 3 file hasil render, diselesaikan dengan render ulang. `i18n-source-hash` menandai 1 judul (hub Bali, karena judul Inggris berubah di batch pembeli); judul Indonesia disamakan lalu di-stamp ulang.
- Website: revert 0d1d9e5 (#220) dan 5df616c (#219). Konflik di `destinations/[slug]/page.tsx` dan `src/interfaces.ts` diselesaikan dengan mempertahankan galeri foto dan hook bahasa Indonesia. STATUS `ID_LOCALE_RESTORED`.
- Urutan deploy WAJIB ekosistem dulu: guards jvto-web membaca ekosistem `main` dan menuntut overlay `i18n.id` (`validate-public-route-contract.mjs` SOURCE_FLOORS). Karena itu 5 alamat `/id/destinations/*` diberi pengecualian SEMENTARA di `scripts/verify-live-parity.allow.json`.

## Sisa kerja (ikut batch berikutnya, jangan jadi PR sendiri)
- Hapus 5 entri `/id/destinations/*` dari `scripts/verify-live-parity.allow.json` setelah website live; sampai saat itu bukti Indonesia diambil dengan menjalankan `node scripts/verify-live-parity.mjs` lokal ke produksi.
- Pengukuran GSC 16 dan 30 Des: tambahkan 8 halaman `/id/` (negara Indonesia). Patokan saat dulu live 20 Nov – 2 Des: 344 tampil, 0 klik, posisi sekitar 8,5.
