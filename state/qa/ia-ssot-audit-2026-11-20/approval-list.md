# Daftar persetujuan (satu kali): yang butuh kata pemilik

Tanggal: 2026-11-20. Terukur di produksi hari ini. Tidak satu pun dikerjakan. Jawab "setuju" atau "tidak, karena …" per nomor.

## A. Narasi bertumpuk: satu topik ditulis ulang di banyak bagian

Ukuran: `stacking/topic-stacking-2026-11-20.json` (alat `tools/topic-stacking.mjs`). Bagian = teks dari satu judul h1/h2/h3 ke judul berikutnya, hero ikut dihitung. Dari 69 halaman non-ulasan, **49 halaman** memuat satu topik di 3 bagian atau lebih (125 pasangan halaman-topik; 115 di luar halaman pemilik topiknya). 58 dari 115 itu ada di halaman tur.

| # | Di mana | Yang terukur | Rekomendasi | Risiko bila salah |
|---|---|---|---|---|
| A1 | 13 halaman tur yang memuat Ijen (bukan 15) | DIPUTUSKAN 2026-11-20, versi 9 bagian. Skrining Ijen disebut di 11-12 dari ±35 bagian | Dihapus dari: baris Health & safety, kartu Fitness level (7 halaman), butir "bring or meet" (1 halaman); entri "Who this journey fits" diubah menjadi persiapan izin dan paspor. Tetap: chip hero, About This Trip, Itinerary, What's Covered, Mandatory Requirements, Documents, Booking terms, Ijen health preparation (terlipat), FAQ. Usulan awal 11 → 6 tidak bisa dijalankan: tiga penjaga menahannya (lihat keputusan `tour-page-ijen-screening-one-home`) | Pembaca yang hanya membuka Health & safety tidak melihat syarat itu di situ |
| A2 | `/` (beranda) | Skrining Ijen di 6 bagian, legalitas (NIB) di 5, Tourist Police di 4, private-only di 4 | Tetap di hero, di bagian keunggulan, dan di FAQ; hapus pengulangan di kartu destinasi Ijen dan di bagian "Why a Tourist Police officer started…" kecuali satu kalimat | Beranda kehilangan penekanan yang memang disengaja; istilah "Tourist Police-Led" di hero tidak disentuh |
| A3 | `/why-jvto` | Legalitas di 6 dari 14 bagian, private-only di 5 | Legalitas tetap di "The JVTO Difference" dan "Proof Locker"; hapus dari "Our Story" ringkas dan dari blok penutup | Halaman hub jadi lebih pendek dari sub-halamannya |
| A4 | `/verify-jvto` | Skrining di 14 dari 49 bagian, Tourist Police di 12, legalitas di 8 | Biarkan. Ini pustaka bukti: tiap bagian adalah satu dokumen | Tetap panjang |
| A5 | `/travel-guide`, `/travel-guide/safety-on-tours` | Hub: skrining 5, penutupan 5. Safety: penutupan 7, Tourist Police 6, skrining 5 | Hub hanya menautkan; penjelasan tinggal di panduan pemiliknya. Safety: bagian skrining dan penutupan diganti satu kalimat + tautan ke panduan pemilik | Pembaca panduan safety harus klik untuk rincian |
| A6 | `/travel-guide/booking-information` | Aturan "Day 1 dalam 14 hari" tertulis di langkah booking, bagian pembayaran, dan FAQ | Hapus kalimat dalam kurung di langkah 3; bagian pembayaran jadi rumahnya | Kecil |
| A7 | `/verify-jvto/press-recognition` | DITARIK: usulan awal menunjuk blok `body_md` yang tidak tampil di halaman, jadi menghapusnya tidak mengubah apa pun. Rujukan ISBN/halaman 287 Stefan Loose tercetak 4 kali | Perlu jejak ulang tiap cetakan ke field yang benar-benar dirender sebelum diajukan lagi | - |
| A8 | Halaman tur | Ulasan tamu yang sama tampil dua kali bila ia menulis di dua platform | Satu per tamu per halaman, label memuat kedua platform; kedua ulasan tetap tersimpan | Satu kutipan berkurang dari tampilan |

Tidak diusulkan diubah: halaman pemilik topik (`/travel-guide/ijen-health-screening` 18 bagian, `/verify-jvto/legal` 12, `/verify-jvto/police-safety` 9, `/travel-guide/rijik-monthly-closure` 7), blok Six Questions, Document Precedence di `/policy`, kartu paket beranda.

Batas ukuran: pola topik adalah kata kunci, jadi sebuah bagian bisa terhitung karena menyebut kata itu sekilas. Angka per halaman adalah batas atas; daftar judul bagian dan kutipannya ada di file JSON.

## B. URL lama yang masih dikunjungi dan mengembalikan 404

GA4, 21 Agu sampai 18 Nov 2026.

| # | URL | Sesi | Rekomendasi tujuan 301 |
|---|---|---|---|
| B1 | `/travel-guide/bromo-vs-ijen-comparison` | 7 | `/travel-guide` |
| B2 | `/policy/return` | 2 | `/policy/booking-payment-cancellation` |
| B3 | `/policy/terms` | 1 | `/policy` |

Butuh izin karena guardrail jvto-web "no new 301s". Volumenya kecil; boleh juga dibiarkan.

## C. Nama

| # | Yang terukur | Rekomendasi |
|---|---|---|
| C1 | Bilah bawah footer masih mengetik "Privacy Policy" dan "Policies" (`Footer.tsx:169,171`), berbeda dari nama di sumber ("Privacy & Data Protection", "Policy Hub") | Pakai nama dari sumber, atau putuskan bahwa tautan hukum di footer memang boleh bernama pendek |
| C2 | Di JSON-LD `BreadcrumbList` tiga artikel blog, nama butir terakhir adalah slug ("2026 06 11 Kawah Ijen Guide") | Beri `meta.navLabel` di sumber blog |

## D. Akses

| # | Yang terjadi | Tindakan pemilik |
|---|---|---|
| D1 | Search Console menolak akses baca (403); klik, impresi, posisi tidak terukur | Tambahkan `jvto-reader@jvto-gdata-mcp.iam.gserviceaccount.com` sebagai pengguna Restricted di Search Console |

## E. Butir baru 2026-11-21

| # | Yang terukur | Rekomendasi | Risiko bila rekomendasi salah |
|---|---|---|---|
| E1 | Alamat email di `/contact` tidak terbaca di teks halaman oleh pembaca tanpa JavaScript (tolok ukur 2026-11-21: S4 "NOT ON PAGE"; Cloudflare menyamarkannya) dan tidak ada di `llms.txt`. Email hanya terbaca di JSON-LD | Tambahkan email ke `llms.txt` (satu baris di sumber feed); penyamaran Cloudflare di halaman dibiarkan karena menahan spam | Alamat lebih mudah dipanen robot spam dari `llms.txt` |
| E2 | Metrik privat tersimpan di repo: `metrics-baseline-2026-11.json` (sesi GA4 per halaman, ID properti), `tools/audit-sheets.json` dan `tools/audit-docx01.txt` (klik, impresi, posisi per URL), alamat akun layanan pembaca. Repo privat; tidak dilayani API ekosistem; ikut ter-rsync ke VPS | Biarkan. Riwayat git tetap memuatnya walau dipindah, dan angka ini dipakai untuk ukur ulang 2026-12-18 | Bila repo suatu hari dibuka, angka trafik ikut terbuka |
| E3 | Feed Google Things to Do (`5-experience-engine/partner-feed/google-things-to-do.feed-output.json`) tertinggal dari kontrak tur: regenerasi uji 2026-11-20 mengubah 114 baris tambah / 136 baris hapus (antara lain "Quality Hotel Accommodation", "Milky Way stargazing", dan satu baris skrining yang sudah dihapus dari halaman). Tidak ada langkah npm atau CI yang menjalankan pembuatnya | Regenerasi dalam satu commit tersendiri dan tinjau seluruh diff sebelum push, karena feed ini dibaca Google | Teks produk di Google berubah sekaligus di 17 tur; bila ada rumusan baru yang keliru, ia ikut terbit |

Tidak diajukan sebagai butir: blok "Six questions to ask any operator". Terukur di `stacking/topic-stacking-2026-11-20.json`: blok itu tampil di 14 halaman dan menambah tepat 1 bagian untuk tiga topik (skrining Ijen, legalitas, penutupan) di tiap halaman itu. Pemilik sudah memutuskan blok ini tetap (`six-questions-block-stays-on-its-pages`).
