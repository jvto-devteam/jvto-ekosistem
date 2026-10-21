> ARSIP per 2026-10-21: sejarah saja. Item terbuka dari berkas ini harus ada di STATUS.yaml (web) atau state/goals.json (ekosistem); daftar kerja aktif: web state/handoff-2026-10-21-typed-text-all-families.md.

# Handoff 2026-10-10 - profil Mr. Sam (Agung Sambuko), sesi ekosistem

Status: dikerjakan dan di-commit LOKAL; BELUM di-push (push = deploy, menunggu kata pemilik).

## Selesai [terukur]
- `people.json` leadership[0]: `profileLastReviewed`, `hpwkiPosition` (Pengawas / Anggota, AHU-0001072.AH.01.07.TAHUN 2024),
  `evidence.assetSlugs` (6 grup + portrait), `openItems` (4), `claimBoundary`.
- Potret dipilih pemilik: `agung_sambuko.jpg` didaftarkan sebagai slug `agung-sambuko-portrait-jpg` (inventaris + SSOT);
  sha256 `06862bcd...ad0d`, 382128 B, cocok dengan file live (curl 2026-10-10). Versi webp dan PNG potongan TIDAK didaftarkan.
- Foto kantor `group-at-jvto-office`, `guest-welcome-evening`: ditambahkan atas konfirmasi pemilik (Mr. Sam terlihat).
- Perbaikan sumber: inventaris blok `association-hpwki` merujuk slug yang tak ada (`hpwki-approval-preview-png`) -> `-preview-webp`.
- Tes: `person-profile-assets.test.mjs` diperluas (merah dulu); `test:review-schema`, `test:schema` exit 0; `validate:schema` 319 rute 0 pelanggaran.
- Render: tidak ada output publik yang berubah isi (profil ini belum dirender ke JSON-LD); render noise dikembalikan.

## Temuan belum diputuskan (FLAG ONLY, tercatat di openItems)
1. SPRIN WAL-TRAVEL tidak menyebut Mr. Sam (surat pengawalan untuk PT Java Volcano Rendezvous). Tetap di `hasCredential` dan
   `police-authority.json` -> keputusan pemilik: pindahkan ke bukti perusahaan?
2. SPRIN POLPAR "berlaku sejak tanggal dikeluarkan", tanpa tanggal akhir -> kata "active" belum didukung dokumen.
3. Label Booking.com bernama "Agung" + alamat, bukan nama lengkap.
4. Utang di luar scope: `narrative-claims.json` memakai slug `nib/tdup/hpwki-...-preview-png` yang tak ada di inventaris (7 rujukan);
   `hpwki-approval-preview-webp` file_url menunjuk ke PDF.

## Berikutnya
Baseline ukur AI (skill profil-tim-bukti bagian 4) SEBELUM push; lalu push atas kata pemilik (`git fetch`, `gh run list` kedua repo).
