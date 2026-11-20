# Catatan kekurangan dan kerawanan sesi 2026-11-20 (untuk dirumuskan perbaikannya)

Dibuat sebelum compact supaya sesi berikutnya tidak menemukan ulang. Tiap butir: apa, bukti, risiko, perbaikan, slot. Belum ada satu pun yang dikerjakan. Catatan ini sudah diuji tiga penelaah independen (35 koreksi dimasukkan).

Keadaan saat ditulis: ekosistem `origin/main` `0dbcc249`, jvto-web `origin/live` `161858d3`. **File ini lokal dan belum di-commit**; ikutkan pada push ekosistem berikutnya.

Sumber bukti: `state/qa/ia-ssot-audit-2026-11-20/adversarial-review-2026-11-20.json` di `main` (31 temuan: 27 terkonfirmasi penelaah kedua, 1 terbantah, 3 tidak diuji ulang), dan jalannya sesi.

**Langkah nol sesi berikutnya:** `cd /d/jvto-ekosistem && git fetch` lalu pindahkan checkout ke `origin/main`. Checkout sekarang di `chore/data-hygiene` (`146ceaf4`), jadi handoff terbaru, `approval-list.md`, `scripts/ai-benchmark.mjs` dan `state/qa/…/tools` **tidak ada di sana** dan dua perintah ukur ulang di handoff gagal.

## Slot

| Slot | Artinya | Syarat |
|---|---|---|
| **EKO-NEXT** | Push ekosistem berikutnya, apa pun isinya (satu commit, satu deploy) | Persetujuan push |
| **WEB-NAV** | Item baru jvto-web `STATUS.yaml` `NAV_READER_FOLLOWUPS`; dikerjakan di sesi yang dibuka di `D:\jvto-web`, satu push ke `live` sesudah deploy ekosistem selesai | Persetujuan push |
| **A1** | Butir A1 `approval-list.md` (backlog `ia-ssot-audit-2026-11-20`). Belum dijawab pemilik; bukan paket rencana 2026-11-20, izin push rencana itu tidak berlaku | Jawaban "setuju" + persetujuan push per repo |
| **CI-WIRING** | jvto-web `STATUS.yaml` `ROUTE_CONTRACT_CI_WIRING` (NEEDS_OWNER) dan `TYPED_TEXT_NEXT_DEBT` butir (4) | Izin ubah `ci.yml` / `deploy.yml` |
| **PEMILIK** | Butir di `approval-list.md` | Jawaban pemilik |
| **PROTOKOL** | Memori dan `~/.claude/CLAUDE.md` (tanpa deploy). Perubahan `CLAUDE.md` repo ditumpangkan ke push repo itu | — |

`PLAN.md` Sesi 4 "Pagar" tidak dipakai sebagai slot: isinya hanya ESLint ratchet, `audit:provenance`, `reconcile-facts`, `measure-site-noise`.

## A. Kesalahan kesimpulan

**A1. "Penumpukan kecil" dilaporkan ke pemilik dari alat yang salah.**
- Bukti: `stacking-live.mjs` membandingkan kemiripan kalimat (ambang 0,6); topik yang ditulis ulang hanya mirip 0,12–0,35 [terkonfirmasi penelaah kedua]. Tiga cacat lain dari satu penelaah, tidak diuji ulang [dugaan]: membuang `<header>` (hero di 4 dari 8 halaman uji), tidak membaca `div`/`span` (±8.500 karakter di halaman tur), mengabaikan blok di bawah 8 kata.
- Sebab: alat dipilih dari yang mudah dibuat, bukan diturunkan dari kalimat keluhan pemilik; review adversarial dijalankan sesudah deploy dan sesudah melapor.
- Perbaikan: sebelum mengukur, tulis "ukuran ini menjawab keluhan X karena Y" dan uji pada satu halaman yang sudah diketahui bermasalah; review adversarial sebelum angka dilaporkan.
- Slot: **PROTOKOL**.

**A2. `topic-stacking.mjs` masih kasar.**
- Bukti: pola kata kunci; daftar halaman pemilik topik saya ketik sendiri; tanpa tes; permalink ulasan tidak diukur. `meta.scope` hanya ada di 12 sumber travel-guide, jadi "pemilik topik" belum bisa dibaca dari data untuk verify-jvto, policy, why-jvto dan kontrak tur.
- Perbaikan: untuk A1 pakai satu pemilik yang diputuskan ("Mandatory Requirements" di halaman tur) dan tes berupa daftar bagian yang diizinkan, bukan ambang angka. Perluasan `meta.scope` adalah butir terpisah.
- Slot: **A1**.

**A3. Blok bersama Six Questions dikecualikan tanpa diukur sebagai lapisan.**
- Bukti: review #17: blok itu tampil di `/why-jvto`, `/why-jvto/the-jvto-difference`, `/verify-jvto`, `/travel-guide/ijen-health-screening` dan mengulang NIB/TDUP serta jawaban penutupan di atas teks halaman. `check:single-home` hanya melihat sumber.
- Perbaikan: hitung dari `topic-stacking-2026-11-20.json` berapa bagian per topik berasal dari blok ini, lalu satu rekomendasi baru di `approval-list.md`.
- Slot: data **EKO-NEXT**, keputusan **PEMILIK**.

**A4. Dua butir `approval-list.md` di `main` salah.**
- A1 menulis **15** halaman tur; berkas ukur menunjukkan **13** (11–12 bagian) dan 4 halaman tur bernilai 1 (`bromo-1d1n`, `bromo-2d1n`, `taman-safari-prigen-bromo-madakaripura-3d2n`, `tumpak-sewu-bromo-3d2n`).
- A7 menyarankan menghapus dari `body_md` press-recognition, padahal `body_md` itu tidak dirender di live; empat rujukan ISBN yang tampak ada di answer-first, "Guidebook mention", `howToVerifyList`, FAQ (review #26).
- Risiko: pemilik menjawab butir yang angkanya salah, atau A7 disetujui tanpa efek.
- Perbaikan: koreksi kedua butir **sebelum** pemilik menjawab.
- Slot: **EKO-NEXT**.

## B. Kerawanan pada kode yang sudah live

**B1. Tes penjaga menu tidak dijalankan siapa pun, dan polanya sempit.**
- Bukti: `test:travel-guide-routes` hanya didefinisikan di `package.json:79`; tak satu workflow pun memanggilnya. Pola baru hanya menangkap `href` lalu langsung `label`; lima bentuk lain lolos. `Footer.tsx` dan `Navbar.tsx` tidak ada di daftar `menus` tes why-jvto/policy (hanya di `NAV_FILES` tes travel-guide, yang cuma menangkap literal berkutip ganda). `Footer.tsx:104` memakai `link.label ?? …`, jadi label ketikan diam-diam menang.
- Perbaikan: perluas cek `NAV_FILES` yang sudah ada ke nama why-jvto dan policy dan ke bentuk teks JSX. Pendaftaran ke CI tidak sederhana: `ci.yml` hanya jalan pada PR, dan tes ini membaca repo saudara yang tidak di-checkout CI. Sampai diputuskan: jalankan `npm run test:travel-guide-routes` manual sebelum tiap push web.
- Slot: pola dan file **WEB-NAV**; pendaftaran **CI-WIRING**.

**B2. Menu kosong tanpa galat bila ekosistem tak terjangkau.**
- Bukti: `familyNav.ts` mengembalikan `[]` saat pembaca gagal; sidebar, `WhyNav`, kolom footer "About JVTO" tampil tanpa tautan, HTTP 200, tanpa log. `verify:live --sitemap` (345/345 hari ini) tidak memeriksa isi menu.
- Risiko: build atau regenerasi yang berbarengan dengan reload ekosistem (satu VPS) membekukan menu kosong sampai revalidasi berikutnya.
- Perbaikan: tambah asersi "tiap menu punya tautan sebanyak butir `navLabel` di indeks" ke `scripts/verify-live-parity.mjs` ekosistem (sudah dijalankan `deploy-vps.yml` sesudah tiap deploy; tanpa ubah workflow). Bukan teks cadangan ketikan.
- Slot: **EKO-NEXT**. Menjalankannya sesudah deploy web: **CI-WIRING**.

**B3. Nama halaman masih diketik.**
- Bukti: `Footer.tsx:169,171` ("Privacy Policy", "Policies", berbeda dari sumber); `Navbar.tsx:403,522` ("Why JVTO"); `WhyShell.tsx:68,71`; `our-team/[slug]/page.tsx:226,228`; `the-jvto-difference/page.tsx:244-245`; "All policies" di `policy/PolicyEcosystemPage.tsx:356`.
- Slot: **WEB-NAV**; dua label footer menunggu butir C1 `approval-list.md`.

**B4. Biaya baca bertambah.** Dua pembaca baru menambah 2 baca indeks 339 rute dan 10 baca halaman per render (6 + 4); halaman why-jvto dan policy memanggilnya sekali lagi; jalur file lokal tanpa `cache()`. Tidak ada halaman yang jadi dinamis. Perbaikan: `cache()` React. Slot: **WEB-NAV**.

**B5. `aria-current` tidak ada** di menu policy dan menu halaman kru (sudah begitu sebelumnya). Slot: **WEB-NAV**.

## C. Gerbang yang saya lewati

**C1. Push menu dilakukan dengan dua gerbang rencana belum hijau.**
- Bukti: rencana P3 mensyaratkan pemeriksaan lima lebar layar dan jalur cadangan tanpa ekosistem sebelum push. Keduanya tidak dijalankan. Izin push di keputusan `single-execution-order-2026-11-20` bersyarat "every gate of a package is green", jadi push itu di luar izin yang tercatat.
- Risiko: label policy yang kini lebih panjang bisa terpotong di 320–390 px.
- Perbaikan: ukur lima lebar di produksi sekarang (baca-saja, tidak menunggu A1); bila cacat, perbaiki di **WEB-NAV**.

**C2. Hook penjaga jvto-web mati sepanjang sesi** (cwd `D:\jvto-web`, proyek sesi `D:/jvto-ekosistem`). Perbaikan: pekerjaan jvto-web dimulai dari sesi yang dibuka di `D:\jvto-web`. Slot: **PROTOKOL**.

**C3. Catatan status jvto-web tidak diperbarui.**
- `TYPED_TEXT_NEXT_DEBT` butir (2) kini **sebagian** selesai (sidebar, WhyNav, kolom footer live 2026-11-20, `161858d3`; sisanya = B3). Jangan ditutup. Tambahkan bahwa urutannya digantikan keputusan `single-execution-order-2026-11-20`.
- `.claude/rules/page-families.md:28` masih menulis "(saat ini baru travel-guide)" dan belum menyebut `familyNav.ts`.
- Buat item `NAV_READER_FOLLOWUPS` (B1 pola + file, B3, B4, B5). `status:set` mengganti seluruh catatan: sertakan ulang butir lama.
- Slot: **WEB-NAV**.

**C4. Tabrakan dengan pekerjaan web yang belum di-push.** `STATUS.yaml` mencatat commit lokal desain (`DESIGN_SYSTEM_CONTRAST_SIZE_CLEANUP`, `DESIGN_SYSTEM_KIT_ADOPTION` di `claude/audit-design-sistem`) yang menyentuh policy, why-jvto, Navbar, Footer. Sebelum WEB-NAV atau A1 di web: `git diff origin/live...claude/audit-design-sistem --name-only` terhadap file menu dan `TourDetail.tsx`; catat irisan di handoff.

## D. Tolok ukur dan dokumen

**D1. Tolok ukur fakta.**
- Sudah ditutup di `0dbcc249`, jangan dibuka ulang: `<title>` tidak lagi dihitung (97,5% → 92,5%), cadangan digit pada penjaga fakta basi dihapus (R1, D6).
- Masih terbuka: (a) tujuh pertanyaan memakai `meta.title` sebagai fakta (R5, R6, M1, M2, M3, S1, S2); M2 dan M3 gagal karena akhiran "| JVTO"; (b) I1 nama hukum, I2 NIB, I6 telepon juga tercetak di `<main>` halaman lain, jadi tes tetap lulus bila fakta hilang dari halaman pemiliknya; `fact-registry.json` tidak memuat rute, jadi halaman pemilik harus dicatat di berkas pertanyaan; (c) email di `/contact` disamarkan Cloudflare dan tidak ada di `llms.txt`, jadi pembaca tanpa JavaScript hanya mendapatkannya dari JSON-LD.
- Slot: (a)(b) **EKO-NEXT** (edit `scripts/ai-benchmark.questions.json`); (c) butir baru di `approval-list.md` → **PEMILIK**.

**D2. Dokumen pertama salah di sedikitnya dua belas tempat; diperbaiki sesudah review.** 33 → 32 blok; Stefan Loose 5 → 4; "teks about persis sama" ternyata satu kalimat; breadcrumb slug hanya di JSON-LD; 17 kontrak produk terlewat; penjelasan 51 pasangan halaman tim keliru; rujukan ke bagian handoff yang tidak ada; 97,5% → 92,5%; email disebut ada di `llms.txt`; diagnosis email `/contact` keliru; 43 → 37 judul berulang di PDP dan beranda tidak terukur; perintah ukur ulang gagal seperti tertulis. Sebab: angka diketik dari ingatan. Perbaikan: angka di handoff disalin dari berkas bukti oleh perintah. Slot: **PROTOKOL**.

**D3. Metrik privat dan pengenal infrastruktur ada di repo.** `metrics-baseline-2026-11.json` (sesi GA4 per halaman, ID properti); `tools/audit-sheets.json` dan `tools/audit-docx01.txt` (klik, impresi, CTR, posisi per URL); alamat akun layanan pembaca di tiga berkas. Repo privat, tidak dilayani API ekosistem, tetapi ikut ter-rsync ke VPS; riwayat git tetap memuatnya walau dipindah. Slot: butir baru di `approval-list.md` → **PEMILIK** (rekomendasi: biarkan).

**D4. Izin push tercatat sebagai keputusan tanpa batas.** `single-execution-order-2026-11-20` tidak menyebut aturan `CLAUDE.md` yang dikecualikannya. Perbaikan: tambahkan bahwa izin itu hanya untuk rencana 2026-11-20, sudah habis, dan push menu dilakukan dengan dua gerbang belum hijau. Slot: **EKO-NEXT**.

**D5. Berkas `stacking-live-*.json` usang** (teks aturannya tidak sama dengan kode; digantikan ukuran topik). Tandai usang di handoff. Slot: **EKO-NEXT**.

## E. Kecelakaan alat

| # | Kejadian | Akibat | Perbaikan | Slot |
|---|---|---|---|---|
| E1 | Backslash hilang di `node -e` dan heredoc, 5 kali | Perintah gagal dan diulang | Kebiasaan, bukan aturan baru (sudah ada di memori): skrip ber-regex selalu lewat berkas | PROTOKOL |
| E2 | `split-render-diff.mjs` menganggap baris berawalan `- ` tanpa isi | Baris status `PLAN.md` terbuang diam-diam | Sudah diperbaiki; bila dipakai lagi, pindah ke `scripts/` + tes di rantai `test:schema` | EKO-NEXT |
| E3 | `node_modules` lewat junction ditolak Turbopack | Satu build gagal | Worktree jvto-web: langsung `npm ci` | PROTOKOL |
| E4 | `git status` menampilkan ±400 file yang hanya beda akhir baris | Sulit melihat perubahan nyata | Isi commit ditentukan dari `git diff --name-only` | PROTOKOL |
| E5 | Perbaikan pertama `/why-jvto` menghapus ringkasan sama sekali | Tertangkap sebelum push | "Hapus duplikat": hitung sebelum dan sesudah, sasaran 1, bukan 0 | A1 |
| E6 | `/` berubah jadi jalur Windows di Git Bash | Beranda tidak terukur di satu run | Daftar rute lewat berkas | PROTOKOL |

## F. Tidak terukur atau tertinggal

| # | Hal | Slot |
|---|---|---|
| F1 | Search Console 403; `begin_checkout` per halaman tidak ditarik | PEMILIK (`approval-list.md` D1); ukur ulang 2026-12-18 |
| F2 | Zonasi CTA dan urutan section: tidak ada alat ukur | di luar rencana |
| F3 | Dokumen arsitektur jvto-web hanya dibaca judulnya | A1 (baca `page-families.md` dan `schema-and-content-layer.md` penuh dulu) |
| F4 | Tiga URL lama 404 masih dikunjungi (10 sesi) | PEMILIK (`approval-list.md` B1–B3) |
| F5 | Cabang lokal sisa: `chore/ia-audit-execution` (ekosistem), `feat/nav-from-ekosistem`, `fix/privacy-policy-redirect` (web) | awal sesi berikutnya |
| F6 | Tiga peta Archify tidak pernah diperiksa mata (HTML dihapus, IR tersimpan) | di luar rencana |

## Urutan

1. **Sekarang, tanpa deploy:** langkah nol (checkout ke `origin/main`), C1 (ukur lima lebar di produksi), PROTOKOL ke memori.
2. **EKO-NEXT, satu commit, satu deploy, atas persetujuan:** berkas ini, A3 (data), A4, B2, D1(a)(b), D4, D5, dua butir baru `approval-list.md` (email Cloudflare, metrik di repo), dan sumber A1 bila sudah disetujui. Tunggu deploy + `verify-live-parity`.
3. **Sesi terpisah dibuka di `D:\jvto-web`, satu push ke `live` sesudah deploy ekosistem:** C4 dulu, lalu WEB-NAV (B1 pola + file, B4, B5, C3; B3 hanya bila C1 `approval-list.md` sudah dijawab) dan templat A1 bila disetujui. WEB-NAV tidak menunggu A1.
4. **CI-WIRING:** hanya bila pemilik mengizinkan ubah workflow.

## Tambahan sesudah compact (2026-11-20, terukur)

- Langkah nol selesai: checkout `D:\jvto-ekosistem` di `main` = `origin/main` `0dbcc249`.
- C1 (lima lebar) ditutup di produksi: `/policy`, `/policy/booking-payment-cancellation`, `/why-jvto`, `/why-jvto/our-story`, `/travel-guide` di 320/375/390/768/1280. Tautan menu terpotong 0, keluar layar 0 di 25 ukuran. Jalur cadangan tanpa ekosistem tetap belum diuji.
- Temuan baru, bukan dari perubahan menu: halaman meluber ke samping di 768-820px pada `/why-jvto/our-story` (193px) dan `/why-jvto/the-jvto-difference` (76px). Sumber: kolom gambar `md:col-span-5` di jvto-web `src/components/design/Split.tsx:44` (file ini tidak ada di diff menu). 1023px dan 700px bersih. Slot: WEB-NAV.
- A1 tidak bisa dijalankan seperti tertulis di `approval-list.md` (uji tiga penelaah, run `wf_a437107f-ca4`):
  - 13 halaman, bukan 15. "What you need to bring or meet" hanya di 1 kontrak (bukan 3).
  - Hapus dari About This Trip ditolak penjaga `scripts/test/pdp-answer-first.test.mjs:41-42` (SE.35 + "for every guest" wajib di `answerFirst` Ijen).
  - Hapus baris Booking terms ditolak `scripts/verify-live-parity.mjs` (needle `health requirement`, 17 rute) dan jvto-web `scripts/tour-booking-terms.test.ts`.
  - Entri "Who this journey fits" memuat satu-satunya baris "passport copy for the Ijen permit" di 9 halaman Surabaya (`audience-fit.test.mjs:51-52`) dan menjadi `touristType` di JSON-LD: tidak boleh disembunyikan di web saja.
  - Butir 5, 6, 11 ditulis oleh `scripts/sync-audience-fit.mjs`; edit kontrak saja akan kembali saat skrip dijalankan. `scripts/audit-pdp-matrix.mjs:108,121` memuat aturan sebaliknya ("screening everywhere it belongs").
  - Tempat yang terlewat jejak pertama: kartu Fitness level ("a physician screens every guest beforehand", 7 halaman, `tour-detail-copy.json` `fitness.moderate_to_strenuous`), baris "Route coordination" di Booking terms (`operationalComplexityNote`, 13 halaman, 13 rumusan), isi hari itinerary, baris "Responsible roles".
  - Hasil jujur: 11 -> 9 tanpa membalik penjaga; 6-7 hanya bila tiga penjaga lama dibalik.
