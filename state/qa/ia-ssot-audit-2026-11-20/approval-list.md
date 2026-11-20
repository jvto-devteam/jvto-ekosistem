# Daftar persetujuan (satu kali): yang butuh kata pemilik

Tanggal: 2026-11-20. Semua butir terukur di produksi hari ini. Tidak satu pun dikerjakan; tiap butir memuat rekomendasi. Jawab "setuju" atau "tidak, karena …" per nomor.

## A. Narasi yang tertulis lebih dari sekali

| # | Halaman | Yang terukur | Rekomendasi | Risiko bila salah |
|---|---|---|---|---|
| A1 | `/travel-guide/booking-information` | Aturan "Day 1 dalam 14 hari → sampai 100%" tertulis di langkah booking (bagian 1), di bagian pembayaran (bagian 2), dan di FAQ. Tenggat transfer bank/Wise tertulis di bagian 2 dan di FAQ | Hapus kalimat dalam kurung di langkah 3 bagian 1; bagian 2 jadi satu-satunya rumah, FAQ tetap (keputusan FAQ boleh mengulang) | Pembaca yang hanya membaca daftar langkah tidak melihat aturan 14 hari |
| A2 | `/verify-jvto/press-recognition` | Rujukan Stefan Loose (ISBN, hal. 287) tertulis 5 kali: answer-first, segmen buku panduan, daftar "cara memverifikasi", blok `body_md` bagian, FAQ | Hapus butir ISBN/halaman dari blok `body_md` bagian; empat lainnya tetap | Satu tempat rujukan berkurang; buktinya sendiri tidak berubah |
| A3 | `/policy` | Tiap kebijakan dijelaskan dua kali: kartu ringkas dan paragraf di teks resmi (kemiripan 0,61–0,63) | Biarkan. Sudah diputuskan (`policy-hub-precedence-shown-twice-until-gate-changes`) | Tetap terlihat ganda |
| A4 | `/why-jvto/our-team` | Dua kru punya teks "about" yang persis sama ("Love meeting people from different backgrounds…", item ke-2 dan ke-3) | Pemilik memberi teks asli untuk salah satunya; sampai itu ada, biarkan | Dua profil tampak salin-tempel |
| A5 | PDP tur (contoh `/tours/from-surabaya/ijen-papuma-tumpak-sewu-bromo-4d3n`) | Ulasan tamu yang sama tampil dua kali karena ia menulis di Google dan di Trustpilot | Tampilkan satu per tamu per halaman, dengan kedua nama platform di labelnya. Kedua ulasan tetap tersimpan dan tetap punya permalink | Satu kutipan berkurang dari tampilan PDP |

Tidak masuk daftar karena memang satu sumber yang ditayangkan berulang, atau sudah diputuskan: blok Six Questions, nama paket dan label platform di kartu ulasan kru, judul dokumen di kartu dan daftar `/verify-jvto/legal`, label peran di `/entity`, kartu destinasi beranda (dua tata letak, satu tampil per lebar layar).

## B. URL lama yang masih dikunjungi dan mengembalikan 404

GA4, 21 Agu sampai 18 Nov 2026.

| # | URL | Sesi | Rekomendasi tujuan 301 |
|---|---|---|---|
| B1 | `/travel-guide/bromo-vs-ijen-comparison` | 7 | `/travel-guide` |
| B2 | `/policy/return` | 2 | `/policy/booking-payment-cancellation` |
| B3 | `/policy/terms` | 1 | `/policy` |

Butuh izin karena guardrail jvto-web "no new 301s". Risiko: hampir nol; volumenya kecil, jadi boleh juga dibiarkan.

## C. Nama dan keterbacaan

| # | Yang terukur | Rekomendasi |
|---|---|---|
| C1 | Breadcrumb 3 artikel blog menampilkan slug ("2026 06 11 Kawah Ijen Guide"), bukan judul; hub blog "Blog" vs judul "Insights" | Beri `meta.navLabel` di 4 sumber blog, sama dengan pola menu; teks labelnya dari pemilik atau dari judul artikel |
| C2 | Email JVTO tidak terbaca sebagai teks di `/contact` (ada di JSON-LD dan `llms.txt`; tolok ukur butir S4) | Tampilkan alamat email sebagai teks di samping tombolnya |
| C3 | Breadcrumb permalink ulasan ("Rogier Blok's review") berbeda dari judul halaman | Biarkan; breadcrumb pendek memang disengaja |

## D. Akses

| # | Yang terjadi | Tindakan pemilik |
|---|---|---|
| D1 | Search Console menolak akses baca (403), jadi klik/impresi/posisi tidak terukur; hanya GA4 | Tambahkan `jvto-reader@jvto-gdata-mcp.iam.gserviceaccount.com` sebagai pengguna Restricted di Search Console |
