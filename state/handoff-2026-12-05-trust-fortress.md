# Handoff 2026-12-05 — Forensic Digital Trust Fortress: blueprint selesai, perbaikan siap dieksekusi

Baca berkas ini pertama, lalu `state/PRIORITIES.md`, `state/owner-preferences.md`,
`docs/research/2026-12-05-blueprint-forensic-trust-fortress.md`, dan `state/fix-ready/2026-12-05-trust-fortress-fixes.md`.

## 1. Keadaan
| Hal | Nilai |
|---|---|
| Ekosistem `main` | `34f9fba5` (PR #72 merged, deploy sukses 2026-12-05) |
| PR terbuka | jvto-devteam/jvto-ekosistem#75 (blueprint + fix-ready + 7 slot bukti di `goals.json`), CI hijau, menunggu merge pemilik |
| jvto-web `live` | `486ab8df` (PR #236: FAQPage `/destinations`, terbukti live 2026-12-05) |
| Masalah terpisah | Deploy jvto-web berstatus merah: langkah `validate-jsonld-schema` dapat 403 saat mengambil `sitemap.xml` dari VPS (juga terjadi di run `60597cf0` sebelumnya). Aplikasi tetap naik. Penyebab 403 belum dibuktikan. |

## 2. Yang dieksekusi berikutnya (urutan, satu repo per sesi, deploy tidak berdekatan)
**Sesi A — jvto-ekosistem (tanpa keputusan pemilik):**
- F1 Google Maps `isPrimary` di `review-platforms.json` (bertentangan dengan keputusan "Google Maps-only public rating").
- F5 Rekord `route-profiles` + `access-status` untuk Ijen; bereskan 3/6/9 km, 1.800/1.872 m, 2.386/2.379 m, 01:00/02:00,
  "Fully accessible", 600°C tanpa sumber; tambahkan entitas Ijen UNESCO Global Geopark.
- F6 Label KBLI 79911 = "Jasa Informasi Pariwisata", tambah 62019 di `verify-jvto-pages/legal.source.json`.
- F3 (bagian ekosistem) lima field lisensi pada emitter ImageObject + gerbang GATE-IMG dengan tes penyuntik cacat.
- Satu commit/PR, render dengan `JVTO_GENERATED_AT` terkunci, cek diff hanya isi.

**Sesi B — jvto-web (setelah deploy Sesi A selesai):**
- F2 Organization penuh di keluarga `/verify-jvto` (`src/components/seo/PageJsonLdCombined.tsx` baris 185, 244) + hash 64-hex tampil.
- F3 (bagian web) ImageObject yang dirakit di web.
- F4 redirect `/packages/surabaya/3d2n/1|2` ke PDP 3D2N setara (dari `archive/package-data-snapshot`).
  Bagian `noindex` PDF bukti **menunggu keputusan pemilik**.

## 3. Menunggu keputusan pemilik (jangan dieksekusi)
Pangkat AIPDA vs Bripka; Sprin/1443/2023 teredaksi; Akta No. 04 hash saja; PDF bukti noindex; hub "things to do";
`/de/`; kembar 3D2N bila kueri belum pindah per pengukuran ≥2026-12-24.

## 4. Jebakan yang terbukti di sesi ini
- Laporan forensik Google Sites memakai data s.d. 24 Nov: sabotase 3 sudah selesai; jangan dikerjakan ulang. Cek status live
  dulu (bab 2 blueprint).
- `review-platforms.json` dibaca di beberapa tempat: cari pembaca dengan parsing import, bukan grep.
- Folder Drive "Dokumen & Regulasi" memuat NIK/alamat pihak ketiga: jangan salin ke repo tanpa redaksi.
- Branch kerja ekosistem dihapus otomatis setelah merge: setelah PR merge, mulai ulang branch dari `origin/main`.
