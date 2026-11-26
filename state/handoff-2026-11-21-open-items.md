# Butir terbuka sesudah sesi audit IA dan A1 (diukur ulang 2026-11-21)

> **2026-11-26:** butir SEO/visibilitas AI yang masih terbuka di sini dipindah ke `state/PRIORITIES.md`: E8 (feed Google Things to Do, menunggu pemilik) dan P3/D1 (akses Search Console `sc-domain`, kini OD2). W4 dan W8 sudah SELESAI. Butir lain tetap berlaku dari berkas ini.

Menggantikan `state/handoff-2026-11-20-session-weaknesses.md` sebagai daftar kerja. File lama tetap sebagai riwayat; jangan dikerjakan dari sana.

Aturan isi: hanya butir yang masih terbuka. Tiap butir diukur ulang hari ini pada `jvto-ekosistem origin/main e83663e6` dan `jvto-web origin/live de2b7355` (`de2b7355` = pembaruan status vulkanik otomatis di atas `161858d3`, tidak menyentuh kode). Label: **[terukur]** = perintah dijalankan dan hasilnya dilihat hari ini; **[dugaan]** = belum dijalankan. Tidak ada butir baru di luar yang ditemukan sesi ini.

## Status Paket 1 (dikerjakan 2026-11-21, ikut commit yang memuat file ini)

| # | Hasil |
|---|---|
| E1 | Selesai, dengan batas. `scripts/verify-live-parity.mjs` kini menuntut, di 18 halaman non-hub tiga keluarga (travel-guide, why-jvto, policy), tautan bernama ke tiap saudaranya **di dalam `<aside>`** (menu samping). Footer dan navbar tidak dibaca: review menunjukkan footer menautkan semua halaman why-jvto dengan nama yang sama, jadi versi pertama tidak bisa gagal di sana. Produksi 61/62 lulus (1 rute dikecualikan sejak 2026-10-11). Tes `scripts/test/verify-live-parity-menu.test.mjs` (tiga kasus: menu ada, tidak ada menu, sidebar kosong tapi footer utuh) terdaftar di `test:schema`. Tidak diperiksa: urutan, butir berlebih, keadaan aktif, menu navbar dan footer |
| E2 | Selesai. Tujuh pertanyaan tidak lagi memakai `meta.title`. Produksi: di halaman 92,5% -> 97,5%; di JSON-LD 85% -> 70% (frasa baru memang tidak ada di JSON-LD); llms.txt 75%; fakta kritis hilang 0. Satu-satunya yang tidak di halaman: S4 email |
| E3 | Tidak terbukti, ditutup. Skrip hanya membaca `<main>` rute yang ditulis di pertanyaan (I1, I2 `/verify-jvto/legal`; I6 `/contact`), jadi halaman lain tidak bisa meluluskannya |
| E4 | Selesai. Batas izin ditambahkan ke keputusan `single-execution-order-2026-11-20` |
| E5 | Ditandai di sini: `stacking/stacking-live-before.json` dan `stacking-live-after.json` usang; ukuran yang berlaku `topic-stacking-2026-11-20.json` |
| E6 | Ditutup tanpa butir baru. Terukur: blok Six Questions tampil di 14 halaman, 1 bagian untuk tiga topik per halaman. Pemilik sudah memutuskan blok tetap (`six-questions-block-stays-on-its-pages`) |
| E7 | Selesai. `approval-list.md` bagian E: E1 email, E2 metrik di repo, E3 feed Google |
| Bila gerbang merah hanya dengan baris "menu link" | Bukan otomatis cacat isi. Satu baca ekosistem yang gagal saat halaman dibuat ulang menghilangkan satu butir menu; empat halaman why-jvto menyimpannya sampai 24 jam (`revalidate` 86400), travel-guide dan policy 5 menit [terukur dari kode, belum pernah terjadi]. Tindakan: jalankan ulang langkah revalidate + verify di workflow |
| E8 | **Belum.** Menunggu kata pemilik (`approval-list.md` E3) |
| E9 | Tidak dikerjakan; syaratnya belum terpenuhi di paket ini (tidak ada render) |
| `.gitignore` | Baris `.gstack/` ikut di-commit |

## Sudah tertutup, jangan dibuka ulang

| Butir lama | Bukti penutup |
|---|---|
| Langkah nol (checkout tertinggal) | `D:\jvto-ekosistem` di `main` = `origin/main` `e83663e6` [terukur] |
| C1 lima lebar layar | 5 halaman x 5 lebar di produksi: tautan menu terpotong 0, keluar layar 0 [terukur 2026-11-20] |
| A4 dua butir `approval-list.md` salah | Baris A1 (13 halaman, diputuskan) dan A7 (ditarik) sudah dikoreksi di `main` [terukur] |
| A1 skrining Ijen di halaman tur | Live `e83663e6`: 13 halaman 11-12 -> 9 bagian; empat kalimat lama 13/7/13/1 -> 0; kontrol 4 halaman non-Ijen tetap 1. Keputusan `tour-page-ijen-screening-one-home` [terukur] |
| A2 alat ukur topik kasar (untuk A1) | Diganti penjaga daftar-field di `scripts/test/audience-fit.test.mjs` [terukur] |
| Cabang dan worktree A1 | Dihapus [terukur] |

## Paket 1: EKO-NEXT (satu push, satu deploy ekosistem, atas persetujuan push)

| # | Butir | Bukti hari ini | Yang dikerjakan |
|---|---|---|---|
| E1 | Menu bisa kosong tanpa ada yang tahu | `scripts/verify-live-parity.mjs` memuat 0 kata `navLabel` [terukur]. `familyNav.ts` tidak punya teks cadangan dan memakai `index.routes ?? []` [terukur]. Perilaku "menu kosong, HTTP 200" saat ekosistem tak terjangkau [dugaan: jalur cadangan belum pernah dijalankan] | Tambah asersi di `verify-live-parity.mjs`: jumlah tautan menu why-jvto dan policy di halaman live = jumlah sumber ber-`navLabel`. Tanpa ubah workflow |
| E2 | Tolok ukur memakai judul halaman sebagai fakta | 7 pertanyaan (R5, R6, M1, M2, M3, S1, S2) ber-`path: "meta.title"` [terukur pada M2; enam lainnya dari review, format sama] | Ganti ke fakta isi di `scripts/ai-benchmark.questions.json` |
| E3 | I1, I2, I6 lulus walau fakta hilang dari halaman pemiliknya | Ketiganya menunjuk `organization.json`, tanpa rute pemilik [terukur] | Catat rute pemilik per pertanyaan di berkas yang sama |
| E4 | Izin push tercatat tanpa batas | Keputusan `single-execution-order-2026-11-20` tidak memuat kata batas/habis/gerbang [terukur] | Tambah satu kalimat: izin hanya untuk rencana 2026-11-20, sudah habis; push menu dilakukan dengan dua gerbang belum hijau |
| E5 | Berkas ukur usang masih tampak sah | `stacking/stacking-live-before.json` dan `-after.json` masih ada tanpa tanda [terukur] | Tandai usang di handoff (alat kemiripan kalimat tidak bisa melihat keluhan) |
| E6 | Blok Six Questions tidak pernah dihitung sebagai lapisan | Tidak ada baris tentangnya di bagian usulan `approval-list.md` [terukur] | Hitung dari `topic-stacking-2026-11-20.json`, lalu satu butir baru untuk pemilik |
| E7 | Dua butir pemilik belum ada di `approval-list.md` | grep `Cloudflare` dan `metrics-baseline` = 0 [terukur] | Tambah: (a) email `/contact` disamarkan Cloudflare dan tidak ada di `llms.txt`; (b) metrik privat tersimpan di repo (rekomendasi: biarkan) |
| E8 | Feed Google Things to Do tertinggal dari kontrak | `google-things-to-do.feed-output.json` masih memuat 1 baris "Pre-hike health screening" [terukur]. Regenerasi uji 2026-11-20 mengubah 114/136 baris (teks lama lain ikut berganti) [terukur]. Tidak ada langkah npm atau CI yang menjalankan `transform_jvto_to_ttd_feed.py` [terukur] | Commit tersendiri di dalam push yang sama: regenerasi, tinjau seluruh diff. Butuh kata pemilik karena feed ini dibaca Google |
| E9 | `split-render-diff.mjs` dipakai berulang tapi tanpa tes | Ada di `state/qa/.../tools/`, 0 di `scripts/` [terukur]. Pernah membuang satu baris diam-diam (sudah diperbaiki) | Bila dipakai lagi: pindah ke `scripts/` + tes di rantai `test:schema` |
| E10 | File ini | lokal | Ikut di-commit |

## Paket 2: WEB-NAV (sesi dibuka di `D:\jvto-web`, satu push ke `live` sesudah deploy Paket 1 selesai)

Dibuka di `D:\jvto-web` karena hook penjaga repo itu mati bila sesi dimulai dari folder lain [terukur: peringatan hook muncul tiap giliran sesi ini].

| # | Butir | Bukti hari ini | Yang dikerjakan |
|---|---|---|---|
| W0 | **Cek dulu:** cabang desain belum di-push menabrak file menu | `design/skin-v2` 4 commit di depan `origin/live`, 219 file; 11 di antaranya file menu dan tur: `(website)/layout.tsx`, `PolicyEcosystemPage.tsx`, `policy/sidebar.tsx`, `travel-guide/sidebar.tsx`, `why-jvto/SidebarDesktop.tsx`, `why-jvto/sidebar.tsx`, `Footer.tsx`, `Navbar.tsx`, `WhyShell.tsx`, `TourDetail.tsx`, `TourBookingTerms.tsx`, ditambah `travel-guide/EcosystemTravelGuidePage.tsx` yang merender menu travel-guide [terukur, dikoreksi review 2026-11-21: `page-families.md` tidak termasuk]. **Kontrak baru dengan gerbang ekosistem:** menu keluarga harus tetap berada di dalam `<aside>`, dengan `href` relatif berkutip ganda, dan menautkan hub dengan `navLabel`-nya; bila cabang desain mengubah itu, `verify-live-parity.mjs` diubah di langkah yang sama. Jalankan `node scripts/verify-live-parity.mjs --base=<build lokal skin-v2>` sebelum cabang itu di-push. `claude/audit-design-sistem-c780dc`: 1 commit, 1 file, tidak menabrak [terukur] | Putuskan urutan dengan pemilik cabang itu sebelum mengedit; jangan mengedit 12 file itu di dua cabang sekaligus |
| W1 | Tes penjaga menu tidak dijalankan siapa pun | `test:travel-guide-routes` hanya di `package.json:79`; 0 rujukan di `.github` [terukur] | Jalankan manual sebelum tiap push web. Pendaftaran ke CI = Paket 4 |
| W2 | Label ketikan masih menang di footer | `Footer.tsx:104` `link.label ?? ...` [terukur] | Perluas pola tes ke bentuk ini dan ke `Footer.tsx`, `Navbar.tsx` |
| W3 | Nama halaman masih diketik | `Footer.tsx:169` "Privacy Policy", `:171` "Policies"; `Navbar.tsx:403,522` "Why JVTO"; `WhyShell.tsx:68,71,181`; `our-team/[slug]/page.tsx:226,228`; `the-jvto-difference/page.tsx:245`; `PolicyEcosystemPage.tsx:356` "All policies" [terukur] | Baca dari pembaca menu. Dua label footer menunggu butir C1 `approval-list.md` |
| W4 | Pembaca menu tanpa `cache()` | 0 kata `cache` di `familyNav.ts` [terukur]. Jumlah baca tambahan per render [dugaan: dihitung dari kode, tidak diukur] | SELESAI (diukur 2026-11-21): `origin/live` `familyNav.ts` mengimpor `cache` dan membungkus `getWhyJvtoNav`/`getPolicyNav` |
| W5 | `aria-current` tidak ada | 0 di `policy/sidebar.tsx` dan `why-jvto/sidebar.tsx` [terukur] | Tambah di tautan aktif |
| W6 | Halaman meluber ke samping di lebar tablet | `/why-jvto/our-story` 193px dan `/why-jvto/the-jvto-difference` 76px di 768px; 143px di 820px; bersih di 700 dan 1023 [terukur 2026-11-20]. Elemen: kolom `md:col-span-5` di `src/components/design/Split.tsx:44`. Bukan akibat perubahan menu (file itu tidak ada di diff) | Perbaiki di `Split.tsx`; ukur di 320/375/390/768/820/1280 sebelum push |
| W7 | Jalur cadangan tanpa ekosistem belum pernah diuji | Gerbang rencana P3 yang dilewati [terukur: tidak ada bukti run] | `JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9 npx next start` pada build yang sama; catat apa yang tampil di menu |
| W8 | Catatan status jvto-web tertinggal | `STATUS.yaml` tidak memuat `NAV_READER_FOLLOWUPS`; `TYPED_TEXT_NEXT_DEBT` butir (2) masih berbunyi seperti sebelum menu live [terukur]. `.claude/rules/page-families.md` di `origin/live` [dugaan: tidak terbaca lewat git hari ini karena galat jalur; cek di checkout] | SELESAI (diukur 2026-11-21): `origin/live` `STATUS.yaml` memuat `NAV_READER_FOLLOWUPS` (2 kemunculan; `TYPED_TEXT_NEXT_DEBT` kini merujuknya) |
| W10 | `/why-jvto/our-team` tidak punya menu keluarga | 0 blok `<aside>` di halaman itu di produksi; tautan saudaranya hanya ada di footer [terukur 2026-11-21]. Karena itu halaman ini dikecualikan dari cek E1 (`PAGES_WITHOUT_MENU`) | Beri menu yang sama dengan halaman why-jvto lain, lalu hapus pengecualian di `verify-live-parity.mjs` dan di tesnya |
| W9 | 10 judul di pencarian navbar berubah ke nama menu pendek | `search-index.output.json` di `e83663e6` memakai `meta.navLabel` [terukur di berkas]. Tampilan di layar [dugaan: belum dilihat] | Lihat sekali di produksi; bila pemilik ingin judul panjang, ubah di `generate-evidence-amplification.mjs:262` (ekosistem) |

## Paket 3: PEMILIK (jawaban, bukan kode)

| # | Butir | Keadaan |
|---|---|---|
| P1 | `approval-list.md` A2, A3, A5, A6, A8 (penumpukan di beranda, why-jvto, travel-guide, booking-information, ulasan ganda) | Belum dijawab. Sebelum menjawab: tiap butir harus dijejak ke field yang dirender dan ke penjaganya, seperti A1. A1 versi pertama salah karena langkah itu dilewati |
| P2 | A7 (ISBN Stefan Loose tercetak 4 kali) | Ditarik; perlu jejak ulang ke field yang benar-benar tampil |
| P3 | B1-B3 (tiga URL lama 404 yang masih dikunjungi), C1-C2, D1 (akses Search Console) | Belum dijawab. Search Console masih 403 untuk akun layanan pembaca [terukur 2026-11-20] |
| P4 | Sisa di halaman tur sesudah A1 | Tetap tampil dan tidak masuk keputusan: baris "Route coordination" (13 halaman), baris "Responsible roles" (13), `highlightsBullets` menyebut screening di 3 kontrak [terukur]. Kalimat "this page does not" tidak lagi ada di kontrak maupun copy tur: 0 [terukur]. Turun di bawah 9 bagian butuh membalik tiga penjaga; pemilik sudah menolak 2026-11-20 |
| P5 | Ukur ulang GA4 | Pada atau sesudah 2026-12-18, skrip yang sama dengan `metrics-baseline-2026-11.json` |

## Paket 4: CI-WIRING (hanya dengan izin ubah workflow)

Mendaftarkan `test:travel-guide-routes` ke CI, dan menjalankan asersi menu (E1) sesudah deploy jvto-web. `ci.yml` hanya jalan pada PR dan tes itu membaca repo saudara yang tidak di-checkout CI [dugaan: dari review 2026-11-20, tidak diukur ulang hari ini]. Tempatnya: `STATUS.yaml` `ROUTE_CONTRACT_CI_WIRING` (ada, baris 57) dan `TYPED_TEXT_NEXT_DEBT` butir (4) [terukur].

## Sisa kecil di luar paket

| Butir | Bukti | Tindakan |
|---|---|---|
| `.gitignore` di `D:\jvto-ekosistem` berubah, belum di-commit | 1 baris `.gstack/`, ditulis alat browser sesi ini [terukur] | Ikutkan di Paket 1 atau kembalikan; jangan dibiarkan tak bertuan |
| Cabang lokal sisa | ekosistem: `chore/ia-audit-execution` (`0dbcc249`), `chore/data-hygiene` (`146ceaf4`); web: `feat/nav-from-ekosistem`, `fix/privacy-policy-redirect`, keduanya sudah ada di `live` [terukur] | Hapus atas kata pemilik (penghapusan cabang) |
| Dua butir tanpa alat ukur | Zonasi CTA dan urutan section; tiga peta Archify tidak pernah dilihat mata | Di luar rencana; tidak dikerjakan |

## Kerawanan cara kerja yang terbukti di sesi ini (sudah masuk memori, bukan pekerjaan)

1. Angka dilaporkan sebelum diuji: "penumpukan kecil" (alat salah), "11 -> 6" (tiga penjaga menahan), "15 halaman" (13). Ketiganya tertangkap review, dua di antaranya sesudah sampai ke pemilik. Aturan: review adversarial sebelum angka atau usulan dikirim.
2. Usulan hapus teks dibuat tanpa menjejak field ke penjaganya. Tiga dari enam usulan A1 ditolak tes yang sudah ada.
3. Teks tur ditulis skrip (`sync-audience-fit.mjs`), bukan tangan. Edit kontrak saja akan kembali.
4. Gerbang paritas hijau bukan bukti perubahan tayang: ia tidak memeriksa field yang diubah A1. Bukti harus dari berkas "sebelum" produksi + ukur ulang.
5. Sesi dibuka di repo yang salah mematikan hook penjaga repo lain.

## Urutan

1. Paket 1 (ekosistem), tunggu deploy dan paritas.
2. W0, lalu Paket 2 (web), satu push.
3. Paket 3 berjalan sejajar; tiap jawaban pemilik menjadi paket kecil sendiri dengan jejak-dulu.
4. Paket 4 hanya bila diizinkan.
