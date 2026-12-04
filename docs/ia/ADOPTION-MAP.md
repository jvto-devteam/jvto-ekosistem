# Peta Adopsi Teknik — Forensic Report & GEO Studio

Status: 2026-12-05. Basis: `origin/main` (269 review, 341 route setelah pembersihan) dan `origin/live`.
Sumber yang dipetakan: Interactive Forensic Report & GEO Studio, Seek Sophie IA, Competitive SEO Audit Ijen,
Intelligence Studio V4.

Dokumen ini bukan penilaian atas laporan. Ini peta keputusan: teknik mana yang **diadopsi sekarang**,
mana yang **diadaptasi**, mana yang **ditunda karena data belum ada**, dan mana yang **tidak boleh diulang**
karena already live.

## 1. Prinsip adopsi

Satu teknik masuk hanya bila memenuhi empat syarat:

1. **Dampak goal jelas** — menyentuh G1–G17, bukan menambah aktivitas.
2. **Data siap** — angkanya ada di ekosistem atau bisa diverifikasi dari sumber primer.
3. **Tidak menambah URL baru** kecuali sudah lolos ambang data dan gerbang pemilik.
4. **Tidak mengulang pekerjaan** yang sudah ada di `origin/main` / `origin/live`.

Kalau salah satu tidak terpenuhi: **verify, adapt, atau defer** — bukan dipaksakan.

## 2. Tabel adopsi

| # | Teknik | Goal | Dampak | Kesiapan data | Keputusan | Cara adopsi / guardrail |
|---:|---|---|---|---|---|---|
| 1 | Hapus ulasan yang beririsan nama kru | G1, G15 | Tinggi | 4 record ada | **Selesai 2026-12-05** | 291, 293, 295, 296 diarsipkan; 308 disiapkan; count 269 |
| 2 | Tutup celah alias di GATE-REV | G1 | Tinggi | Data alias ada | **Selesai 2026-12-05** | `Ghufrano` ditambahkan ke `people.json` + reconciliation |
| 3 | Hentikan AggregateRating pada Organization | G1 | Tinggi | Sudah tidak ada di output | **Jangan ulang** | Verifikasi sekali; jangan buat proyek baru |
| 4 | Review hanya di PDP, 0 duplikat | G1 | Tinggi | 9 Review unik di 4D3N; tidak ada duplikat | **Audit, bukan proyek** | Cek semua PDP; jangan ubah yang sudah bersih |
| 5 | Unifikasi entitas eksternal (NIB, alamat, 2015) | G5, G15 | Tinggi | Data benar ada; profil pihak ketiga di luar repo | **Owner track** | GetYourGuide s260697, TripAdvisor, Trustpilot; satu NIB 1102230032918, Bondowoso, 2015 |
| 6 | Jembatan komersial di pilar (From price, pickup, compare) | G10, G11 | Tinggi | 17 kontrak siap | **Adopt sekarang** | Tabel banding + harga From + pickup + durasi; jangan menunggu halaman baru |
| 7 | 25–30 blok jawaban fan-out | G6, G7 | Tinggi | Ijen 22, Bromo 22, Tumpak 20, Madakaripura 20, Papuma 19 | **Adopt** | Tambah 3–8 blok per pilar dari pertanyaan yang sudah ada di GSC/guide |
| 8 | Triad bukti: citation + quotation + statistic | G7, G15 | Tinggi | Sumber ada di eko | **Adopt sebagai aturan tulis** | Tiap blok: angka + sumber + tanggal + kutipan lapangan; bukan menumpuk statistik |
| 9 | Byline ganda (founder + medical reviewer) | G4 | Tinggi | Hanya Ijen punya reviewer | **Adopt Ijen; defer 4 pilar** | Jangan mengarang reviewer; minta nama/tanggal atau biarkan kosong |
| 10 | 12–18 foto lapangan per pilar | G7, G9 | Sedang | Ijen 90, Bromo 179, Tumpak 66, Madakaripura 22, Papuma 11 | **Verifikasi, bukan produksi baru** | Papuma kurang 1; jangan memesan ulang 12–18 untuk semua |
| 11 | 3 hub things-to-do + ItemList | G6, G12 | Tinggi potensial | 0/3 crew visit | **Defer URL** | Bangun modul "things to do" di pilar sekarang; URL hanya setelah 3 crew visit |
| 12 | 10 URL /id/ | G4, G10 | Sedang | 8 sudah live | **Adapt** | Tambah maksimal 2 setelah data; jangan 10 sekaligus |
| 13 | 10 URL /de/ | G4 | Sedang | 0 route, 0 konten; CTR 8,28% belum ada di repo | **1 pilot setelah GSC** | Verifikasi country export; satu halaman Jerman, bukan 10 |
| 14 | 9 video YouTube + chapters | G16 | Sedang | Tidak ada aset video | **Defer produksi** | Siapkan slot VideoObject; produksi setelah footage owner |
| 15 | Google Things to Do via Spotinga | G10, G17 | Tinggi komersial | Feed ada | **Track ops terpisah** | Jangan campur dengan IA web; Place ID + Free Booking Links |
| 16 | CI/CD anti-regresi | G6, G17 | Sedang | Guards web live; eko test:schema ada | **Jangan buat sistem baru** | Tambah check modul baru ke gate yang ada |
| 17 | Evaluasi GEO kausal | G4, G16 | Sedang | Baseline 30 prompt ada | **Adopt sebagai dashboard** | Jangan janjikan sebab-akibat; ukur multi-run/multi-negara |
| 18 | Sitemap, /my-booking noindex, 301 legacy | G2, G12 | Tinggi | Sebagian besar sudah live | **Verify saja** | Jangan ulang 301 blog; cek header noindex dan canonical UTM |
| 19 | 34 warning metadata gambar | G5 | Tinggi | `copyrightNotice` sudah di main; 108 file pihak ketiga | **Jangan buka proyek 1.208** | Audit 108 file; jangan klaim lisensi JVTO atas foto tamu/press |
| 20 | Google Maps jadi `isPrimary` | G10 | Rendah | Trustpilot primary; hanya validasi schema | **Optional cleanup** | Ubah saat menyentuh file; tidak perlu slice sendiri |
| 21 | Serang pelanggaran SE.2047 kompetitor | G15 | Rendah/berisiko | Ada bukti | **Tolak framing menyerang** | Cukup nyatakan kepatuhan JVTO; jangan menyerang pihak lain |

## 3. Yang sudah selesai — jangan diulang

- `aggregateRating` pada Organization sudah tidak ada di output pilar/home.
- `ratingValue: 0` di 17 product contract sudah tidak ada.
- 301 `/blog/2026-06-11-kawah-ijen-guide` sudah ada di `next.config.ts`.
- `sitemap-update.xml` / `sitemap-video.xml` tidak ada; `/my-booking` sudah `X-Robots-Tag: noindex`.
- `copyrightNotice` untuk foto galeri sudah ada (commit `616fecd6`).
- Web CI guards sudah hidup; patch lama `web-guards-not-in-ci.step2.patch` obsolete.
- 4 review kru (291, 293, 295, 296) sudah diarsipkan dan dihapus dari korpus publik; route 341, review 269.
- Galeri pilar sudah 11–179 foto; target 12–18 bukan proyek baru.

## 4. Yang ditunda — dan alasannya

| Item | Alasan | Yang dikerjakan sekarang |
|---|---|---|
| 3 hub things-to-do | 0/3 crew visit; URL tipis akan kanibalisasi pilar | Modul POI di pilar + 1 halaman setelah 3 visit |
| 10 URL /de/ | Belum ada konten Jerman; angka 8,28% belum terverifikasi di repo | Verifikasi GSC country; 1 pilot setelah itu |
| 9 video YouTube | Tidak ada footage | Slot VideoObject + chapter plan |
| GTTD activation | Operasional/Spotinga, bukan IA | Feed tetap; aktivasi dengan owner |
| 20 URL locale | Scaled-content risk | 8 /id/ yang ada; 2 tambahan maksimal |

## 5. Guidance per workstream

### W1 — Index, review, entity

- **Do**: konfirmasi 4 nama; arsipkan + 308 + update `reviews.json`/`reviews-detail`; tambah alias Ghufrano; audit Review per PDP; satukan NIB/alamat/tahun di profil pihak ketiga.
- **Don't**: hapus hanya dari kemiripan nama tanpa konfirmasi; jangan sebut 4D3N — data menunjukkan keempatnya di paket 3D2N; jangan klaim rating Organization masih ada.
- **Done**: 0 review kru di korpus publik; 0 node Review di luar PDP/review hub; satu NIB di semua profil.

### W2 — Pilar, fan-out, komersial

- **Do**: tabel banding Ijen/Bromo/Tumpak; harga From + pickup + durasi; 3–8 blok jawaban baru; byline Ijen; foto Papuma +1.
- **Don't**: 3 hub things-to-do sebelum 3 crew visit; jangan tambah 25–30 blok sekaligus; jangan mengarang reviewer 4 pilar.
- **Done**: pilar menjawab pertanyaan komersial di halaman yang sama; answer block 25–30; 0 broken image.

### W3 — Locale

- **Do**: verifikasi GSC country (ID, DE); satu halaman pilot; human review; hreflang resiprokal.
- **Don't**: 10 URL per bahasa; machine translation massal; /de/ tanpa konten.
- **Done**: 1 pilot /de/ + 2 /id/ baru, CTR terukur, bukan jumlah URL.

### W4 — Earned media, YouTube, GTTD

- **Do**: 1 video/1 placement per sprint; chapter sync; Place ID feed.
- **Don't**: 9 video sekaligus; inauthentic mentions; mencampur dengan template pilar.
- **Done**: minimal 1 aset pihak ketiga yang bisa ditautkan dari pilar.

### W5 — CI/CD & evaluasi

- **Do**: pakai `ia:gates`, `test:schema`, `guards.yml`; tambah check modul baru; ukur 30 prompt multi-run.
- **Don't**: membuat gate baru per halaman; menjanjikan causal GEO.
- **Done**: slice baru tidak menambah error; baseline 30 prompt dijalankan ulang.

## 6. Urutan empat gelombang

| Gelombang | Isi | Output terlihat |
|---|---|---|
| W1 (2–3 hari) | Review archive v3 + 4 review cleanup + alias gate | Filter, distribusi, 0 review kru |
| W2 (3–5 hari) | Ijen pillar v3: compare table, From price, 3–8 blocks, byline | Pilar komersial + fan-out |
| W3 (1 minggu) | 4 pilar lain + 17 PDP | Modul sama, data sama |
| W4 (1 minggu) | /id/ 2 halaman + 1 /de/ pilot + field notes | Locale terukur, bukan 20 URL |

## 7. Skor keputusan

Gunakan skor ini sebelum menambah item:

```
impact (1-3) x data_ready (0/1) x no_new_route (0/1) - rework (0-2)
```

- `>= 3`: kerjakan sekarang.
- `1-2`: adapt atau verifikasi.
- `<= 0`: defer.

Contoh: things-to-do = impact 3 x data 0 x route 0 - rework 0 = 0 → defer.
Compare table = 3 x 1 x 1 - 0 = 3 → kerjakan.

## 8. Tiga temuan baru dari verifikasi

1. **Ada 4 review kru, bukan 3.** `293 Ghufrano Septyan` lolos dari GATE-REV karena `people.json` hanya punya alias `Gufron/Gufran`. Tambah `Ghufrano`; kalau tidak, gate akan terus memberi rasa aman palsu.
2. **Laporan menyebut 4D3N, data menunjukkan 3D2N.** Keempat review (291/293/295/296) memakai `tours/from-surabaya/ijen-bromo-madakaripura-3d2n`; audit harus mulai dari PDP itu, bukan 4D3N.
3. **Target 12–18 foto sudah terlampaui di 4 pilar.** Ijen 90, Bromo 179, Tumpak 66, Madakaripura 22; hanya Papuma 11. Jangan memulai produksi foto baru; cukup +1 Papuma bila perlu.
