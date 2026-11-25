# web-guards-not-in-ci: 11 penjaga jvto-web tidak dijalankan CI mana pun; satu sudah merah 4 minggu tanpa ketahuan

Status: SELESAI, LIVE 2026-11-21. Push `889876d3..4e186387` ke `live`; run `Deploy to VPS` 44925080813 sukses (job `guards`: 9 berkas tes fail 0 skipped 0, `validate:public-routes` "OK: 345 routes"; job `deploy` sukses). Smoke `/` HTTP 200; sitemap live 345 URL / 115 gambar, isi identik dengan sebelum push (selain lastmod). Token terbukti bisa membaca ekosistem (0 skip).
Riwayat: KEDUA LANGKAH DI-COMMIT LOKAL, BELUM PUSH. jvto-web `feat/nav-followups`: `f7f8c9f6` (langkah 1), `4e186387` (langkah 2, patch diterapkan atas persetujuan pemilik 2026-11-21; secret `EKOSISTEM_READ_TOKEN` ada sejak 2026-11-21T16:28Z). Belum terbukti: token benar-benar bisa membaca repo ekosistem (baru terlihat di run CI pertama). Sisa: push ke `live` atas persetujuan, lalu cek run `Deploy to VPS` job `guards` hijau dan smoke test.

## Hasil 2026-11-21 (sesi eksekusi)
- Langkah 1 [terukur]: `validate:public-routes` exit 0 ("OK: 345 routes, 0 violations"); 11 skrip exit 0; `tsc --noEmit` exit 0. Diff 2+/2- per berkas.
- Temuan baru [terukur]: tanpa checkout ekosistem, `test:travel-guide-routes` dan `test:tour-audience-fit` GAGAL, sedangkan `test:home-layout` (1), `test:crew-graph` (4), `test:eeat-alias-drift` (3) SKIP lalu exit 0. `ci.yml` tidak punya checkout ekosistem, dan jvto-ekosistem PRIVATE tanpa secret token di jvto-web (secret yang ada: CRON_SECRET, DEVELOP_SSH_*, ECOSYSTEM_REVALIDATE_SECRET, SITE_URL, VPS_*). Jadi "tambah 11 skrip ke ci.yml" saja = 2 merah + 8 tes diam-diam lewat. VPS (deploy.yml) memakai Node 20; tes TS butuh 22, jadi menjalankan di VPS juga tidak bisa.
- Langkah 2 disiapkan sebagai patch (belum diterapkan; hook `guardrails.mjs` menahan tulis `.github/workflows/`): `state/fix-ready/web-guards-not-in-ci.step2.patch`. Isi: `guards.yml` baru (`workflow_call`, checkout web + ekosistem berdampingan, Node 22, cek berkas index ekosistem ada agar tidak ada skip diam, `npm run test:guards`); `ci.yml` + job `guards`; `deploy.yml` job `guards` + `deploy needs: guards`; `package.json` `test:guards` merantai 11 skrip (satu rumah). Diuji: `git apply --check` OK, tiga YAML terparse, rantai `test:guards` exit 0 lokal.
- Koreksi butir Verifikasi: mengubah `navLabel` TIDAK membuat `test:travel-guide-routes` merah (tes menjaga web tidak mengetik nama). Red check yang benar: kosongkan `navLabel` -> "has no navLabel", exit 1 [terukur, dikembalikan].
- Prasyarat pemilik: buat fine-grained token read-only Contents untuk `jvto-devteam/jvto-ekosistem`, simpan sebagai secret `EKOSISTEM_READ_TOKEN` di `jvto-devteam/jvto-web`. Tanpa secret, job `guards` gagal di checkout dan deploy tertahan.
- Terapkan: `cd D:/jvto-web && git apply D:/jvto-ekosistem/state/fix-ready/web-guards-not-in-ci.step2.patch` (hook harus diizinkan pemilik untuk path workflow).
Ditemukan: 2026-11-21, sesi konteks dasar bagian 1 (peta keluarga halaman)
Repo: web

## Bukti [terukur]
- Diverifikasi pembantah independen: 11 skrip `package.json` jvto-web tidak disebut di `.github/workflows/*.yml` dan tidak dirantai skrip lain: `test:travel-guide-routes`, `validate:public-routes`, `test:home-layout`, `test:home-copy`, `test:volcano-status`, `test:crew-graph`, `test:tour-display-price`, `test:tour-audience-fit`, `test:tour-offsite`, `validate:tour-faq-parity`, `test:eeat-alias-drift`. `ci.yml` jalan hanya pada `pull_request` ke `live` + manual; `deploy.yml` (push ke `live`) menjalankan build, `audit:ecosystem-visible-content`, `validate:jsonld-schema`, `validate:review-pages`.
- Dijalankan 2026-11-21 di cabang `feat/nav-followups`: 10 lulus (exit 0). `validate:public-routes` GAGAL: `/ is published 3x, by tours/from-bali/sitemap.data.ts and tours/from-surabaya/sitemap.data.ts and src/app/sitemap.data.ts`.
- Penyebab kegagalan: validator (`scripts/validate-public-route-contract.mjs`) mengekstrak setiap literal `url("/…")` dari `sitemap.data.ts`. Sejak `fe89dd0d` (2026-10-25) kedua sitemap tur memakai `url("/")` sebagai basis URL gambar (`from-bali/sitemap.data.ts:17`, `from-surabaya/sitemap.data.ts:17`), jadi `/` terhitung terbit tiga kali. Positif palsu; sitemap live tidak salah [dugaan kuat dari kode: `url("/")` = `BASE_URL`, `src/lib/site.ts:11-12`].
- `page.tsx:349` beranda menyebut `home-layout-renderers.test.ts` sebagai penjaganya, padahal tes itu tidak pernah jalan di CI.

## Dampak ke pembaca atau AI
Tidak ada yang rusak di live hari ini. Risikonya: regresi pada urutan beranda, harga tampil 2 pax, nama menu panduan, graph kru, atau kontrak rute lolos ke produksi tanpa tanda. Satu penjaga sudah buta 4 minggu.

## Perbaikan (siap tempel)
1. `src/app/(website)/tours/from-bali/sitemap.data.ts` dan `src/app/(website)/tours/from-surabaya/sitemap.data.ts`: impor `BASE_URL` dari `@/lib/site` dan ganti `tourImageUrls(p, url("/"))` menjadi `tourImageUrls(p, BASE_URL)` (nilai identik). Jalankan `npm run validate:public-routes` -> exit 0.
2. `.github/workflows/ci.yml` (langkah tes yang sudah ada, baris ~48-62): tambah 11 skrip di atas. Agar push langsung ke `live` juga terlindungi, tambahkan langkah yang sama ke `deploy.yml` sebelum build, atau satu skrip `test:guards` di `package.json` yang merantai ke-11 skrip lalu panggil dari keduanya (satu rumah).

## Verifikasi
- Lokal: 11 skrip exit 0.
- Red check: sementara ubah satu `meta.navLabel` panduan di fixture/ekosistem lokal -> `test:travel-guide-routes` merah; kembalikan.
- CI: run `ci.yml` dan `deploy.yml` berikutnya menampilkan ke-11 langkah hijau.
- Kontrol: `npm run validate routes` (sudah di CI) tetap hijau.

## Undo
`git revert <commit>` di jvto-web.

## Gerbang
Mengubah workflow (`.github/workflows/*`) = gerbang: butuh persetujuan pemilik, lalu push ke `live` (deploy produksi). Langkah 1 bisa ikut commit kode web berikutnya. Cabang aktif web `feat/nav-followups` punya 1 commit belum di-push; gabungkan, jangan push terpisah.
