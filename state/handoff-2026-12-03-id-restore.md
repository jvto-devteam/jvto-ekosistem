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
- Entri sementara `/id/destinations/*` di `scripts/verify-live-parity.allow.json` sudah dihapus di branch (parity live 2026-12-03: kelima halaman lulus dengan teks Indonesia). Ikut batch berikutnya.
- Pengukuran GSC 16 dan 30 Des: tambahkan 8 halaman `/id/` (negara Indonesia). Patokan saat dulu live 20 Nov – 2 Des: 344 tampil, 0 klik, posisi sekitar 8,5.

## Live 2026-12-03 (terverifikasi di produksi)
| Item | Hasil |
|---|---|
| eko PR #67 (merge 8857587, deploy 47005341786) | hijau |
| web PR #226 (merge 4c220612, deploy 47006623147) | hijau |
| 8 alamat `/id/` | 8/8 HTTP 200, judul dan deskripsi sama dengan simulasi; sebelumnya 301 ke halaman Inggris |
| hreflang | halaman Inggris pasangan memuat en/id/x-default; `/policy` (kontrol) tidak berubah |
| sitemap | 84 → 92 loc, 8 `/id` |
| `verify:live --sitemap` | 92/92 lulus |
| `verify-live-parity` | 65/66 (/contact dikecualikan); 5 `/id/destinations` lulus dengan teks Indonesia |
| Bukti | `state/qa/id-restore-after-2026-12-03.json` |

Kandidat berikutnya (data, belum dikerjakan): 5 halaman `/id/` melewati target panjang pemilik (judul >60 atau deskripsi >155): ijen-crater, tumpak-sewu, madakaripura, papuma, ijen-health-screening.

Temuan pemeriksa independen di produksi 2026-12-03 (bukan kerusakan akibat restore; kondisi yang sama dengan sebelum 1 Des, belum dikerjakan):
- Tag bahasa halaman (`<html lang>`) di 8 halaman `/id/` masih "en", padahal isinya Indonesia (og:locale id_ID, JSON-LD inLanguage id). Perbaikan di layout jvto-web.
- `/id/tours/from-bali` dan `/id/tours/from-surabaya` belum memuat baris "Tidak termasuk" dan syarat bayar/pembatalan yang ada di versi Inggris.
- Label tautan balik beda: halaman destinasi "English version", halaman tour/panduan "Versi bahasa Inggris".
- Kalimat "Google Maps satu-satunya rating" bersebelahan dengan badge Trustpilot/TripAdvisor (sama di versi Inggris).
