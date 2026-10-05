# Handoff untuk sesi jvto-web: duplikasi di lapisan render

Dibuat 2026-10-06 dari sesi ekosistem yang mengerjakan `docs/handoff-duplicate-content-audit.md`. Semua sisi data sudah selesai dan live (ekosistem `224817d2..75bb1ca7`, deploy `37353257318` sukses). Dokumen ini hanya memuat apa yang tersisa di jvto-web. Tidak ada yang perlu dilakukan di ekosistem.

Label: [terukur] = dihitung dari HTML live 2026-10-06; [terbaca] = dibaca dari kode; [belum diselidiki] = tidak ditelusuri.

## 1. Hub `/policy` mencetak isi yang sama tiga kali (akar A, ada keputusan desain)

File: `src/app/(website)/policy/page.tsx`.

Urutan yang dirender:
1. Kartu kebijakan dari `pageContent.policyTiles`.
2. Baris 216-236: `officialBody` (= `body_md` penuh) di bawah label "Official policy source" dan judul **"Rendered from ecosystem content."** [terbaca]. Isinya mengulang tiga ringkasan kebijakan dan daftar Document Precedence.
3. Bagian precedence dari `pageContent.precedence`.

Bukti [terukur]: "Your Official E-Voucher / Invoice (PDF)" tampil 2 kali di teks yang terlihat. "Covers how to book with JVTO" (dari `body_md`) dan "How to book, deposit and balance requirements" (dari kartu) sama-sama tampil.

Pilihan perbaikan, keduanya di jvto-web:
- berhenti merender `officialBody`; atau
- render `officialBody` tanpa bagian yang sudah ditampilkan kartu dan precedence.

Judul "Rendered from ecosystem content." terlihat pengunjung dan terbaca seperti teks sisa pengembangan; ganti atau hapus apa pun pilihannya.

Sisi data sengaja tidak diubah (keputusan `policy-pages-source-copies-are-intentional` di `STATE/goals.json`). Kalau `officialBody` kosong, bagian itu hilang sendiri, jadi tidak perlu perubahan di ekosistem.

## 2. Halaman kru menampilkan kutipan ulasan dua kali

`/why-jvto/our-team/<slug>` [terukur, `audit-duplicate-narrative.mjs --prefix=/why-jvto/our-team`]: 6 dari 12 rute. Terbanyak `yandi` (7 pasang); contoh kalimat identik di halaman yang sama: "We really loved and were very satisfied with this trip." dan "Had an amazing trip visiting Bromo, Ijen Crater, and Tumpak Sewu Waterfall!". `taufik` punya satu pasang mirip (0.78) antar judul ulasan.

Ini teks ulasan tamu, bukan field profil. Penyebab (komponen mencetak ulasan di dua bagian, atau data ulasan terduplikasi) [belum diselidiki]. Ini sudah ada sebelum perubahan ekosistem; perubahan di sana hanya menghapus `hero.lede`, yang tidak dibaca halaman ini.

## 3. Halaman produk tur punya ~960 pasangan mirip di setiap PDP

[terukur] `Ijen 2D1N` 960, `Bromo 1D1N` 958, `Tumpak Sewu Bromo 3D2N` 962, `Taman Safari 3D2N` 960. Jumlahnya hampir sama di PDP yang tidak disentuh, jadi ini pola render PDP, bukan akibat perubahan data. Contoh yang terlihat: "For 4+ guests, a separate local guide will be provided at each main destination…" identik, dan daftar Private Transport muncul dua kali (dengan dan tanpa awalan "Private Transport:"). Sumbernya [belum diselidiki]; kemungkinan komponen yang sama dicetak untuk mobile dan desktop atau tab, tapi itu dugaan BELUM DIVERIFIKASI.

## 4. Hal yang harus tetap ada di jvto-web

- `EcosystemTravelGuidePage.tsx`: filter `trailingFaq` dari commit `97f51d09` **jangan dihapus**. Sumber `faq.source.json` sekarang hanya menyimpan `faq: { key }`, tetapi render ekosistem mengisi `page.faq` dari blok `faq-list` di `content`, jadi `page.faq` tetap 20 item [terukur: website-output 20 item, JSON-LD 20 Question]. Tanpa filter, FAQ tercetak dua kali lagi.
- Halaman kru membaca teks bio dari roster `/why-jvto/our-team` (`crew_grid[].about`) dan lede dari `meta.answerFirst`. Field `hero.lede` dan `bio.about` di berkas kru individual tidak dibaca. `hero.lede` sudah dihapus dari 11 berkas.
- `highlight` destinasi hanya dipakai sebagai cadangan meta/schema setelah `summary`. `highlight` Madakaripura sudah dihapus; kode tetap aman karena `d.highlight ?? ""`.

## 5. Catatan alat

- `scripts/audit-duplicate-narrative.mjs` hanya menghitung kalimat di atas 45 karakter. `/policy` terbaca 0 dari 4 rute padahal ada pengulangan pendek (entri precedence). Jangan baca 0 sebagai bersih untuk halaman itu.
- Di Git Bash, `--prefix=/markets` diubah menjadi jalur Windows sehingga hasilnya "0/0 rute" (tidak ada yang diukur). Jalankan dengan `MSYS_NO_PATHCONV=1`.

## Cara mengukur ulang setelah perbaikan

```bash
cd /d/jvto-web
MSYS_NO_PATHCONV=1 node scripts/audit-duplicate-narrative.mjs --prefix=/why-jvto/our-team
MSYS_NO_PATHCONV=1 node scripts/audit-duplicate-narrative.mjs --prefix=/tours/from-surabaya/ijen-2d1n
curl -s https://javavolcano-touroperator.com/policy | grep -o "Rendered from ecosystem content" | wc -l
```

Jangan deploy jvto-web berdekatan dengan deploy ekosistem (satu VPS).
