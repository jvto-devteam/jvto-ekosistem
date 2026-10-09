# Handoff ke sesi jvto-web: blok jawaban (`data-answer-block`)

> **SELESAI (v3, 2026-10-08). Jangan dikerjakan ulang.** Semua tahap sudah live dan terukur: Tahap 1 (`ba56f68a`), PDP (`41694346`), `/entity` dan perluasan `routes()` ke sekitar 322 route (`9ff687c8`). Homepage tetap tanpa blok (keputusan owner). Hasil ukur live 2026-10-08: 73 halaman berblok, tidak satu pun di bawah 1.0. Rangkuman dan penjaga ada di `state/goals.json` keputusan `answer-block-fd-workstream-closed`. Isi di bawah dipertahankan hanya sebagai riwayat; bagian "Parkir" di dalamnya juga sudah usang (kapasitas kendaraan, status `tumpak-sewu-bromo-3d2n` dan frasa bersyarat Ijen sudah ditutup sesi 2026-10-06).

Versi 2, 2026-10-05. Ditulis dari sesi jvto-ekosistem. Dokumen ini adalah satu-satunya instruksi untuk sesi jvto-web; ia menggantikan potongan instruksi terpisah yang diberikan sebelumnya.

**Status per versi 2:** Tahap 1 sudah dikerjakan sesi web (`ba56f68a`, live; terukur `/policy` 1.33, `/policy/privacy` 1.50, `/policy/booking-payment-cancellation` 1.33, `/policy/inclusions-exclusions` 1.50, `/destinations` 1.00, `/tours` 1.25). **Tahap 2 (homepage) dibatalkan**: owner memutuskan homepage tetap tanpa blok. Sisa pekerjaan: Tahap 3 (PDP) dan Tahap 4 (cakupan CI).

## 0. Konteks dan aturan keras

**Tujuan.** Validator `scripts/validate-geo-ci.mjs` hanya menghitung Fact Density (FD) pada blok `data-answer-block`. Kalau halaman tidak punya atribut itu, validator mengukur 120 kata pertama (label `fallback`), dan angkanya tidak sebanding. Teks `answerFirst` untuk semua halaman di bawah ini **sudah ada dan sudah live di ekosistem**. Pekerjaan sesi ini hanya render dan cakupan CI.

**Larangan.**
1. Jangan ubah teks `answerFirst` dari sisi web. Teks dimiliki ekosistem. Kalau FD sebuah halaman < 1.0 setelah diukur, laporkan angkanya dan berhenti di halaman itu.
2. Jangan menulis jalur, nama field, atau identifier yang belum kamu lihat di keluaran alat sesi ini. Semua lokasi di dokumen ini sudah diverifikasi pada 2026-10-05 terhadap jvto-web `live` `9fda70c1`, tapi nomor baris bisa bergeser: cari ulang dengan grep.
3. Jangan nyalakan `--enforce-fd`. FD tetap advisory (keputusan owner).
4. Jangan commit atau push tanpa persetujuan eksplisit dari owner di chat. Branch `live` men-deploy produksi.
5. Jangan mengubah `/why-jvto/reviews/*` dan `/why-jvto/our-team/*`. Profil kru dikecualikan oleh keputusan tertulis, halaman ulasan menunggu keputusan owner.

**Cara kerja satu komponen.** `src/components/website/AnswerBlock.tsx` merender `<div data-answer-block>` berisi teks polos, dan mengembalikan `null` untuk teks kosong. Validator membaca isi blok sampai `</div>` pertama, jadi **jangan menaruh elemen anak di dalamnya**. Prop `tone` bernilai `dark` (default) atau `light`. Pakai `light` di atas latar terang.

**Token.** Teks bisa memuat `{PACKAGE_COUNT}`, `{PACKAGE_COUNT_BALI}`, `{PACKAGE_COUNT_SURABAYA}`, `{PRICE_FROM}`, `{GOOGLE_RATING}`, `{GOOGLE_REVIEW_COUNT}`. Semuanya diisi oleh `applyLiveNumbers(text, await getLiveNumbers())` dari `@/lib/publicContent/liveNumbers`. Token yang tampil mentah di live adalah bug. Jangan pernah menghapus pemanggilan itu.

## 1. Persiapan (sekali)

```bash
cd /d/jvto-web
git fetch --all
git status -sb          # branch live; saat ini behind 1 -> git pull dulu
```

Baseline sebelum perubahan apa pun, simpan keluarannya:

```bash
node scripts/validate-geo-ci.mjs --base-url=https://javavolcano-touroperator.com --ekosistem=/d/jvto-ekosistem
```

Catat baris `Fact Density (advisory): ... measured on answer block: N/34`. Nilai awal yang diharapkan: median 1.33, 34 route, 0 di bawah ambang.

Buat satu branch kerja. Urutan commit di bawah (Tahap 1 sampai 4) dibuat sebagai commit terpisah di branch yang sama, supaya bisa dibalik satu per satu.

## 2. Tahap 1: render blok di /destinations, /tours, /policy

Teks sudah live. Halaman-halaman ini sudah menampilkan `answerFirst`, tapi dengan `<p>` atau `<div>` biasa. Ganti **pembungkusnya** saja. Pastikan tiap halaman berakhir dengan tepat satu `data-answer-block` (jangan render dua kali).

| Halaman | Berkas | Yang diganti | Tone |
|---|---|---|---|
| `/destinations` | `src/components/website/DestinationsHub.tsx` | variabel `heroAnswer` (ada fallback bawaan, pertahankan) di hero | dark |
| `/tours` | `src/components/website/ToursPageClient.tsx` | blok `answerFirst` (cari `answerFirst ?`) | light (latar `bg-gray-50`) |
| `/policy` | `src/app/(website)/policy/page.tsx` | `<p>{answerFirst}</p>` di hero | dark |
| `/policy/*` (3 anak + `[slug]`) | `src/app/(website)/policy/PolicyEcosystemPage.tsx` | `<div>` manual `{answerFirst}` | dark |

Catatan: `/tours` sudah memakai `applyLiveNumbers`; jangan ubah. `PolicyEcosystemPage` diimpor oleh `booking-payment-cancellation`, `inclusions-exclusions`, `privacy` dan `[slug]` (hasil grep), jadi satu perubahan menutup empat halaman.

**Verifikasi tahap 1 (lokal, terhadap ekosistem lokal; kalau tidak, build membaca konten live):**

```bash
JVTO_EKOSISTEM_CONTENT_BASE_URL= JVTO_EKOSISTEM_CONTENT_ROOT=/d/jvto-ekosistem npm run build
JVTO_EKOSISTEM_CONTENT_ROOT=/d/jvto-ekosistem npm run audit:ecosystem-visible-content
```

Commit: `feat(web): render answer block on destinations hub, tours index and policy pages`.

## 3. Tahap 2: homepage. DIBATALKAN, jangan dikerjakan

Keputusan owner 2026-10-05: **homepage tanpa blok jawaban, seperti semula.** Pada hari yang sama blok sempat dirender (`d67afaf4`), owner menilainya berisik dan jelek, lalu di-revert (`41b62e4d`, `b650788c`). Komentar `NOT AN OVERSIGHT — DO NOT RE-ADD` di `src/components/website/Home/Hero.tsx` **berlaku kembali dan benar**. Catatan resminya: `jvto-ekosistem/state/goals.json`, entri `homepage-answer-block-restored` (rantai: `homepage-answer-block` → `homepage-answer-block-reversed` → `homepage-answer-block-restored`).

Aturan untuk sesi ini:
- Jangan render `<AnswerBlock>` di homepage dan jangan mengubah `Hero.tsx`.
- Jangan masukkan `/` ke `routes()` di `validate-geo-ci.mjs`. FD homepage diukur pada 120 kata pertama (fallback), bukan blok, dan itu pengecualian tercatat, bukan cacat.
- Prop `answerFirst` di `Hero.tsx` dan pengisian token di `page.tsx` tetap dibiarkan.
- Kalau suatu hari blok diminta lagi, bentuk visualnya harus berbeda dan butuh keputusan owner baru.

## 4. Tahap 3: 17 halaman produk (PDP)

**Prasyarat sudah terpenuhi.** Kontrak produk di ekosistem sudah memuat field `answerFirst` (commit ekosistem `eb9d1422`, ter-deploy). Cek sebelum mulai:

```bash
curl -s "https://ekosistem.javavolcano-touroperator.com/api/file?path=2-product-and-commercial-core/tour-products/tours__from-surabaya__ijen-2d1n.product-contract.json" | grep -c answerFirst
```

Harus ≥ 1. Kalau 0, berhenti dan laporkan.

**Alur data.** `getEcosystemTourPackageDetail` (`src/lib/ecosystemContent/tourPackageDetail.ts`) membaca seluruh kontrak, lalu **memetakan field editorial satu per satu** (sekitar baris 140: `description`, `keyExperiences`, `physicalDifficulty`, ...). `answerFirst` belum ada di pemetaan itu, jadi saat ini terbuang.

**Yang dikerjakan:**
1. Tipe `TourPackageDetail` di `src/interfaces.ts` (sekitar baris 149): tambahkan `answerFirst?: string`.
2. `tourPackageDetail.ts`: tambahkan `answerFirst: typeof editorial.answerFirst === "string" ? editorial.answerFirst : ""` di pemetaan, sejajar `description`.
3. Render `<AnswerBlock>{data.answerFirst}</AnswerBlock>` **di satu tempat saja**: komponen `src/components/website/TourDetail.tsx`, tepat di bawah lede/hero. Kedua halaman (`tours/from-surabaya/[slug]/page.tsx` dan `tours/from-bali/[slug]/page.tsx`) memakai komponen itu. Teks polos: **tanpa** `applyLiveNumbers` (field ini tidak memakai token). Tone sesuai latar hero detail.

**Verifikasi:** build lokal seperti Tahap 1, lalu buka satu PDP lokal dan pastikan satu `data-answer-block`.

Commit: `feat(web): render answer block on tour package pages from the product contract`.

## 5. Tahap 4: cakupan CI (selalu terakhir)

`routes()` di `scripts/validate-geo-ci.mjs` hanya meloloskan `/verify-jvto`, `/why-jvto` dan `/travel-guide`, tanpa `/why-jvto/reviews/`. Akibatnya halaman lain tidak pernah diukur CI. Setelah Tahap 1 sampai 3 selesai, perluas filter ke:

`/destinations`, `/destinations/*`, `/tours`, `/tours/from-surabaya/*`, `/tours/from-bali/*`, `/policy`, `/policy/*`, `/blog`, `/blog/*`, `/contact`, `/isic/*`, `/markets/*`. **Tanpa** `/` (homepage, lihat Tahap 2).

Biarkan `/why-jvto/reviews/*` tetap dikecualikan. Pertahankan `UNSCORED` untuk profil kru. FD tetap advisory.

Urutan ini sengaja terakhir: kalau cakupan diperluas sebelum blok dirender, CI melaporkan puluhan baris `fallback` yang menyesatkan.

Commit: `chore(ci): measure fact density on destinations, tours, policy, blog, contact, isic and markets`.

## 6. Verifikasi akhir (sebelum minta persetujuan push)

```bash
node scripts/validate-geo-ci.mjs --base-url=https://javavolcano-touroperator.com --ekosistem=/d/jvto-ekosistem
```

Hasil ini masih mengukur situs **live** (perubahan belum deploy), jadi jangan heran kalau halaman baru masih `fallback`. Bukti sebenarnya ada di langkah pasca-deploy. Sebelum itu cukup pastikan build lokal dan `audit:ecosystem-visible-content` lolos, lalu minta persetujuan owner untuk push.

## 7. Setelah deploy (butuh persetujuan push lebih dulu)

Smoke test penutup (wajib, bukan opsional):

```bash
for u in /destinations /tours /policy /policy/privacy \
  /tours/from-surabaya/ijen-2d1n /tours/from-bali/bromo-ijen-3d2n; do
  printf "%s " "$u"; curl -s "https://javavolcano-touroperator.com$u" | grep -o data-answer-block | wc -l
done
printf "/ (harus 0) "; curl -s https://javavolcano-touroperator.com/ | grep -o data-answer-block | wc -l
curl -sI https://javavolcano-touroperator.com | head -1
```

Setiap halaman di loop harus mencetak `1`, dan `/` harus `0`. Lalu jalankan ulang `validate-geo-ci.mjs` dan bandingkan dengan nilai harapan:

| Halaman | FD harapan / terukur |
|---|---|
| `/destinations` | 1.00 (terukur di live) |
| `/tours` | 1.25 (terukur di live; sebelumnya saya salah memperkirakan 1.50) |
| `/policy`, `/policy/privacy`, `/policy/booking-payment-cancellation`, `/policy/inclusions-exclusions` | 1.33, 1.50, 1.33, 1.50 (terukur di live) |
| 17 PDP | 1.33 sampai 2.00 (offline, token tidak dipakai; terendah `bromo-1d1n` 1.33) |
| `/` (homepage) | tidak diukur sebagai blok; pengecualian tercatat |

Kalau ada halaman di bawah 1.0, kembalikan ke sesi ekosistem untuk penulisan ulang teks. Jangan mengedit di web.

Jangan hitung FD dengan alat lain atau pola lain untuk dibandingkan dengan tabel ini: tabel ini memakai pola `validate-geo-ci.mjs` pada blok. Pola `audit-answer-structure.py` berbeda dan angkanya tidak sebanding.

## 8. Format laporan akhir

1. Koreksi (kalau ada klaim sebelumnya yang salah).
2. Tahap yang selesai, dengan commit.
3. Tabel FD per halaman: sebelum, sesudah, sumber ukur (`block` / `fallback`).
4. Halaman yang di bawah 1.0 (kalau ada), dikembalikan ke ekosistem.
5. Hal yang tidak diketahui.

## 9. Di luar scope sesi ini (jangan dikerjakan, hanya catat)

Keputusan owner, belum ada:
- 249 halaman `/why-jvto/reviews/N` (FD 0.00 sampai 0.27, semuanya `fallback`). Sudah di luar pengukuran CI. Belum diputuskan apakah dikecualikan seperti profil kru di audit manual.
- `/entity`: tidak punya sumber `answerFirst` di ekosistem; datanya dari `getEcosystemExternalEntities`. Perlu keputusan: di luar standar blok, atau dibuatkan sumber.

Parkir, milik sesi ekosistem:
- Kapasitas kendaraan bertentangan: kontrak produk menyebut MPV 1-3 / Minibus 4-11, `from-surabaya.source.json` menyebut Toyota Hiace 4-9.
- Kontrak `tumpak-sewu-bromo-3d2n` berstatus `excluded_from_jvto_web_main_public_snapshot` tetapi muncul di sitemap live. Kemungkinan sumber selisih 13 vs 12 pada hub Surabaya (judul "12 Private Packages", blok jawaban "13 itineraries").
- `from-surabaya.source.json` masih berisi "Health-certificate coordination ... when current access rules require it", framing bersyarat yang dilarang aturan owner (skrining Ijen wajib untuk setiap tamu).

## Changelog

- v2 (2026-10-05): (1) Tahap 2 homepage dibatalkan sesuai keputusan owner "tanpa blok, seperti semula" (`homepage-answer-block-restored`); `/` dikeluarkan dari cakupan CI dan dari smoke test blok (kini harus `0`). (2) Tahap 1 ditandai selesai (`ba56f68a`). (3) Nilai FD harapan diganti angka terukur di live: `/tours` 1.25 (bukan 1.50), empat halaman `/policy` 1.33–1.50. (4) Commit message Tahap 4 tidak lagi menyebut "home".

- v1 (2026-10-05): pertama kali dikirim. Menggabungkan paket A, B, A2 dan C. Perubahan terhadap potongan instruksi sebelumnya: (1) homepage masuk sebagai Tahap 2 setelah keputusan owner mencabut `homepage-answer-block`; (2) paket B dipindah ke Tahap 4 (terakhir); (3) paket C sudah tidak menunggu ekosistem karena kontrak sudah ter-deploy; (4) `/` dan PDP ditambahkan ke daftar cakupan CI.
