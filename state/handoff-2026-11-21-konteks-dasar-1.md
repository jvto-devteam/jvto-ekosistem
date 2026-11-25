# Handoff 2026-11-21: konteks dasar bagian 1 (peta keluarga halaman) SELESAI

Hasil: `state/context/families.md` lengkap: 15 keluarga (13 di index + 2 hanya-web), 339/339 rute index masuk tepat satu keluarga [terukur, `node state/context/check-family-coverage.mjs` exit 0]. Tiap keluarga punya: rute, sumber, pemilik teks, pemilik schema, penguji, keputusan, butir terbuka, temuan.

Cara kerja: 12 subagen baca-saja (satu per keluarga), lalu workflow `verify-family-findings` (10 pembantah independen) menguji temuan sebelum ditulis. 6 dari 10 klaim dikoreksi detailnya oleh pembantah (mis. baris blog 90-93 bukan 818; label `/entity` sudah dikecualikan allowlist).

## Diubah sesi ini (lokal, TANPA commit)
| Berkas | Perubahan | Bukti |
|---|---|---|
| `state/context/families.md`, `state/context/check-family-coverage.mjs` | baru | pengukur exit 0 |
| `state/two-repo-map.md`, `state/blueprint-konteks-dasar-dua-repo.md` | koreksi K0: keputusan tahun pendirian = `trust-claims.json` `_comment` DEC-002 + `legal_incorporation_year: null` + `organization.json` `foundingDate`; C8 = "Partners as Context" | node: daftar claims C1..C9 |
| `1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json` (2+/2-) | `platforms.trustpilot` 61->63 (= profiles yang tampil); TripAdvisor `verifiedAt` 2026-04-22->2026-10-17 (cek pemilik, STATUS `TRIPADVISOR_LIVE_UNVERIFIED`) | `test:schema` + `test:review-schema` hijau |
| `state/external-parity/diff-2026-11-09.json` (1/1) | diregenerasi `node scripts/external-parity.mjs` | `external-drafts.test.mjs` merah sebelum, hijau sesudah |
| `state/goals.json` (8+/1-) | keputusan baru `tour-display-price-two-pax` (51 keputusan); catatan basi `brief-v1.3-open` (1) dikoreksi | JSON valid, `test:schema` hijau |
| `state/handoff-2026-11-21-open-items.md` (2/2) | W4, W8 SELESAI (diukur di `origin/live`) | git show origin/live |
| `state/explored.md` | 5 baris H->T, 4 baris baru | 6 kolom tiap baris |
| `state/fix-ready/` | 4 berkas baru (bawah) | |

**Wajib saat commit ekosistem berikutnya:** `npm run render:web-content && npm run render:llms` (baris TripAdvisor di `public/llms.txt` masih "verified 2026-04-22"; CI `deploy-vps.yml:149-151` gagal bila `llms.txt` basi). Render parsial `render:llms` saja dicoba dan dikembalikan: feed di disk lebih lama dari yang dipakai `llms.txt` ter-commit. Lalu `git add` path eksplisit (jangan `state/redesign-validation/`, `.tmp.driveupload/`: bukan milik sesi ini).

## Fix-ready
| Berkas | Status | Inti |
|---|---|---|
| `crew-phone-public-api.md` | KE-PEMILIK | 11 nomor ponsel pribadi kru terbaca publik lewat `GET /api/website/page?route=/why-jvto/our-team` (live, tanpa token). Rekomendasi: hapus dari `our-team.source.json` + tes penjaga |
| `web-guards-not-in-ci.md` | SIAP (gerbang workflow) | 11 penjaga web di luar CI; `validate:public-routes` merah sejak `fe89dd0d` (positif palsu `url("/")` di dua sitemap tur; perbaikan 2 baris `BASE_URL`) |
| `web-authoring-drift-families.md` | SIAP (dua repo) | 11 butir: teks tampil/schema diketik di web, komentar kontrak basi, breadcrumb hub tur, bio kru dicocokkan nama depan |
| `orphan-data-files-no-reader.md` | SIAP (bandingkan); hapus KE-PEMILIK | 35 berkas tanpa pembaca; `destination-activity-profiles.json` terbaca publik |

## Tidak diverifikasi
- Apakah nomor kru juga ikut di payload RSC halaman web: HTML live diukur 0 nomor kru; payload terpisah tidak diperiksa.
- Bentuk `@type` hub tur tetap DEFERRED pemilik (STATUS `T04_CONTRACT_GAPS_INDEX_PAGES`), tidak disentuh.

## Keadaan repo [terukur]
- Ekosistem `main` = `origin/main`. Berubah tracked: lima berkas di tabel + `CLAUDE.md` (sesi penyetelan sebelumnya).
- Web `feat/nav-followups` 1 commit di depan `origin/live` (`d20e7e69`, docs status); sesi ini tidak mengubah berkas web.

## Tambahan: nomor kru dihapus (pemilik "Ya, hapus", 2026-11-21)
- `why-jvto/our-team.source.json`: 11 baris `phone` dihapus bedah (0/11 diff), 0 kunci `phone` tersisa.
- Penjaga baru `scripts/test/no-personal-phone-in-public-outputs.test.mjs` (didaftarkan di ujung `test:schema`): merah di HEAD (11 di sumber + 11 di website-output), hijau sesudah; regex dikoreksi agar NPWP16 perusahaan tidak terbaca nomor ponsel.
- `render:web-content` lalu `render:llms` dijalankan: 402 berkas berubah; isi berubah hanya di berkas yang diharapkan (sumber our-team, website-output our-team, review-platforms, llms.txt baris TripAdvisor, goals, diff eksternal, package.json); sisanya timestamp. Rute 339 tetap.
- Hijau: `test:review-schema`, `test:schema`, `validate:schema`, `check:single-home`, `test:live-audit`, pengukur keluarga. Merah: `test:booking-sync`, sudah merah di HEAD bersih (worktree) -> `state/fix-ready/booking-sync-test-fixture-missing-file.md`; tidak dijalankan CI.
- Repo `jvto-devteam/jvto-ekosistem` PRIVATE: nomor di riwayat git tidak publik; tidak perlu tulis ulang riwayat.
- LIVE: commit `84c9296f`, deploy run 44922664995 success. Diukur: `/health` 200, `/why-jvto/our-team` 200 dengan 11/11 tautan kru; API our-team 1 nomor (perusahaan), 0 nomor kru; `llms.txt` live 0 nomor ponsel dan TripAdvisor "verified 2026-10-17".

## SESI BERIKUTNYA
**Selesai:** konteks dasar bagian 1 (`state/context/families.md`).
**Siap jalan:** 3 fix-ready SIAP (bawah); 1 menunggu jawaban pemilik.
**Pilihan sesi:**
1. (Rekomendasi) Konteks dasar bagian 2, prompt P2 di `state/blueprint-konteks-dasar-dua-repo.md` bagian 6 (sudah dikoreksi soal C8). Tempel apa adanya.
2. Perbaikan web kecil, satu sesi web:
```
Tujuan: jalankan D:/jvto-ekosistem/state/fix-ready/web-guards-not-in-ci.md langkah 1 (BASE_URL di dua sitemap tur) dan siapkan langkah 2 (ci.yml/deploy.yml) sebagai diff untuk saya setujui. Repo: web. Baca dulu berkas itu dan state/context/families.md. Tanpa push.
```
3. Setelah pemilik menjawab "ya" untuk nomor kru:
```
Tujuan: jalankan D:/jvto-ekosistem/state/fix-ready/crew-phone-public-api.md (saya setuju hapus nomor kru). Repo: ekosistem. Tes merah dulu, render web-content lalu llms, test:schema; gabungkan dengan perubahan lokal yang tercatat di state/handoff-2026-11-21-konteks-dasar-1.md. Siapkan commit, tunggu persetujuan push.
```
**Satu keputusan pemilik:** tidak ada yang tertunda dari sesi ini; pilih sesi berikutnya (rekomendasi: P2).
