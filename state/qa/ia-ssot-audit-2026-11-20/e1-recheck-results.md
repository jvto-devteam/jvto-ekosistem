# E1: ukur ulang empat kontradiksi audit

Tanggal ukur: 2026-11-20. Baca-saja. Potret: jvto-ekosistem `94c3553c`, produksi `https://javavolcano-touroperator.com` (12 halaman diambil hari ini).

Dua putaran independen per klaim: (1) teks di file sumber ekosistem, (2) teks tampak di HTML produksi. Ditambah tiga alat penjaga repo.

## Hasil

| # | Klaim audit (docx 01 §2) | Sumber ekosistem | Produksi hari ini | Status |
|---|---|---|---|---|
| C1 | Redaksi Flight Disruption berbeda antara `/policy/booking-payment-cancellation` dan `/travel-guide/booking-information` | Kalimat sama di kedua file: "verified natural transport disruption … reactivated once for a 50% Recovery Fee" | Kalimat sama di kedua halaman | **OBSOLETE** |
| C2a | Document Precedence 5 tingkat di `/policy` vs 4 tingkat di `/travel-guide` vs tanpa urutan di `/travel-guide/faq` | `/policy`: 5 tingkat. `travel-guide/index` dan `faq`: kata "precedence" tidak ada | `/travel-guide` dan `/travel-guide/faq`: 0 kemunculan "precedence" | **OBSOLETE** |
| C2b | Document Precedence tampil dua kali di `/policy` | Ada di dua tempat dalam satu file: `payload.body_md` dan `payload.pageContent.precedence` | Judul "Document Precedence" muncul 2 kali di teks tampak | **VERIFIED** |
| C3 | Beranda menyebut credit "transferable to any traveler" tanpa batas; policy membatasi 1 kali | Beranda: "transferable once in writing". Policy: "may be transferred once … A second transfer is not permitted" | Sama. Frasa "any traveler" 0 kemunculan di 12 halaman | **OBSOLETE** |
| C4 | Blok "Six Questions" tampil di 4 URL | Satu sumber: `evidence-amplification/governance.json`; satu komponen web: `components/evidence/TravelerQuestions.tsx` | Tampil di keempat URL audit, plus `/travel-guide/weather-and-closures` dan `/verify-jvto` (6 dari 12 halaman yang diambil) | **VERIFIED** |

Alat penjaga, dijalankan hari ini:

- `npm run check:single-home`: 0 kelompok baru di semua keluarga.
- `npm run reconcile:facts`: 10 fakta, 529 file dipindai (termasuk web), "no conflicting copies".
- `scripts/test/closure-remedy-single-rule.test.mjs`: semua asersi lulus.

## Bacaan

- **Tiga dari empat kontradiksi aturan sudah tidak ada** di sumber maupun produksi. Ini selaras dengan handoff 19 Nov (Sesi A/B brief v1.3 menyamakan aturan penutupan, gangguan penerbangan dan syarat credit).
- **C1 punya satu sisi yang tidak bisa diukur dari sini.** Audit sendiri menulis "cuplikan terindeks lama": yang ia bandingkan adalah cuplikan di indeks Google, bukan halaman. Isi indeks Google tidak diperiksa.
- **C2b dan C4 benar sebagai keadaan, dan keduanya hasil rancangan, bukan salinan lepas.**
  - C2b: `jvto-web/CLAUDE.md` mencatat bahwa `officialBody` di `/policy` wajib tampil karena `deploy.yml` menjalankan `audit:ecosystem-visible-content` yang mewajibkan setiap `body_md` rute `/policy` terlihat.
  - C4: blok itu punya satu pemilik data dan satu komponen; yang berulang adalah penayangannya.
- **Usul audit "HAPUS TOTAL blok Six Questions" bertemu aturan kerja pemilik** yang tercatat di `jvto-ekosistem/CLAUDE.md`: bukti ditenun dan dimaksimalkan, tidak dipangkas. Ini pilihan pemilik, bukan fakta yang bisa diukur.

## Akibat untuk struktur eksekusi

- Workstream "rule drift" audit tidak menyisakan pekerjaan: tidak ada kontradiksi aturan yang terukur.
- Yang tersisa dari audit untuk diputuskan (E2): TG-11 dan TG-12, `/privacy-policy` (404 di produksi), cakupan `/verify-jvto`, `noindex` halaman ulasan, dan sekarang dua tambahan: penayangan ganda Document Precedence di `/policy` dan penayangan blok Six Questions di 6 halaman.

## Batas

- 12 halaman diambil, bukan seluruh situs. Hitungan "Six Questions" berlaku untuk 12 itu.
- Pencocokan frasa harfiah, huruf besar-kecil diabaikan; teks di dalam `<script>` dan `<style>` dibuang.
- Indeks Google, GSC dan GA4 tidak diperiksa.

Data mentah: `.audit/tools/e1-live.json`. Skrip: `.audit/tools/e1-live.mjs`.
