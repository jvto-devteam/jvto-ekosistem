# Handoff 2026-12-10: Tumpak Sewu "how the day runs", token roster, judul kartu PDP, pengaman G3

Permintaan pemilik: kerjakan fix-ready Tumpak Sewu, lalu kelompok D yang masih relevan, tanpa mengulang.

## Keadaan
| Repo | Cabang | Isi |
|---|---|---|
| jvto-ekosistem | `claude/sharp-cray-ccoslb` | section Tumpak Sewu + H1; token roster saat render; `tour-detail-copy.json` `knowBeforeYouGo`; PR #85 (handoff GSC) digabung; P2-CREW-FIELD dicatat diblokir data |
| jvto-web | `claude/sharp-cray-ccoslb` | TourDetail membaca `knowBeforeYouGo`; 3 pengaman G3; STATUS.yaml |

## Urutan tayang (wajib)
1. Merge PR ekosistem ke `main`, tunggu `deploy-vps.yml` hijau (revalidate + parity).
2. Baru merge PR web ke `live` (TourDetail membaca field baru; sebelum ekosistem tayang judul kartu hilang). Tidak berdekatan.

## Bukti lokal (IN_PROGRESS sampai produksi)
- Ekosistem `npm run preflight` exit 0, 339 rute, single-home 0 grup baru.
- Web build dengan ekosistem cabang ini + `next start`: Tumpak Sewu H1 baru, tabel 0 -> 1; 0 token mentah di 7 rute
  (11 / 7 / 4, nama guide urutan roster); `audit:tours` 5/5 exit 0 (typed 17 -> 0); guards 125/125, stale 11/11,
  visible-content lulus, review pages 269/269. Kontrol `/travel-guide/mount-bromo-logistics` tabel 0 tetap.

## Sesudah tayang
```bash
cd /home/user/jvto-web && npm run audit:tours && npm run verify:live -- --sitemap
curl -s https://javavolcano-touroperator.com/travel-guide/tumpak-sewu-logistics | grep -c "<table"     # 1
curl -s https://javavolcano-touroperator.com/why-jvto/our-team | grep -c "{GUIDE_COUNT}"                 # 0
npm run status:set -- TOUR_AUDIT_PROD_2026_12_07 DONE "<angka, kapan>"
```

## Ke pemilik (tidak dikerjakan)
- Label Navbar/Footer yang berbeda dari sumber (STATUS `NAV_READER_FOLLOWUPS`).
- P2-CREW-FIELD: `field-observations/observations.json` 0 catatan.
- DESIGN_SYSTEM_*: commit 2026-11-01 tidak ada di remote.
- Masih diketik di luar sumber CMS: `trust-claims.json:393`, `madakaripura-waterfall.content.json:2598` ("11 / 7 / 4").

## LIVE 2026-12-10 ~13:40Z
Ekosistem #94 (deploy 48556782678) lalu web #260 (deploy 48557254534), berurutan, keduanya hijau. Produksi:
`audit:tours` exit 0 (typed 17 -> 0, render 0, faq 18/0, parity 58/59, 0 tour gagal); `verify:live --sitemap` 82/82;
Tumpak Sewu tabel 1 + H1 baru; 0 token roster mentah, 11 / 7 / 4 dan 7 nama guide di 7 rute; kontrol Bromo logistics tidak berubah.
STATUS web: TOUR_AUDIT_PROD_2026_12_07 DONE (commit di cabang, belum di live: ikut push kode berikutnya).
