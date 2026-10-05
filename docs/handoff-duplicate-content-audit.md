# Handoff: audit dan perapian duplikasi narasi di ekosistem

Dibuat 2026-10-05 dari sesi jvto-web. Dokumen ini adalah instruksi awal untuk sesi ekosistem; baca sampai habis sebelum mengubah apa pun.

## Prompt pembuka (tempel ini di sesi baru)

> Baca `docs/handoff-duplicate-content-audit.md`, lalu jalankan `npm run audit:duplicate-content` dan kerjakan sesuai urutan di dokumen itu. Satu jenis halaman per putaran. Jangan mengubah angka atau klaim hukum. Berhenti dan tanya hanya untuk redaksi yang butuh keputusanku.

## Tujuan
Mengurangi narasi yang berulang dan menumpuk (noise) di konten sumber, sampai ke akarnya, tanpa melebar ke pekerjaan lain.

## Tiga akar duplikasi (pisahkan sejak awal)
| Akar | Contoh | Tempat perbaikan |
|---|---|---|
| A. Render (komponen mencetak satu field dua kali) | judul destinasi + paragraf, FAQ tampil dua kali, kartu bukti title = paragraf | **jvto-web**. Sudah diperbaiki dan live 2026-10-05 (commit `97f51d09`). Jangan dikerjakan di sini |
| B. Data berulang antar field | `summary` vs `answerFirst` vs `description`; `highlight` vs `summary` | **ekosistem, sesi ini** |
| C. Narasi ditulis dua kali di field berbeda | teks budaya Overview vs Practical; `hero.lede` = `bio.about`; FAQ ada di blok dan di `faq` | **ekosistem, sesi ini** |

Bila sebuah temuan ternyata akar A, catat ke jvto-web dan lanjut; jangan diedit di sumber.

## Alat
```bash
cd /d/jvto-ekosistem
npm run audit:duplicate-content                       # semua grup, ambang 0.7
npm run audit:duplicate-content -- --group=destinations --min=0.5
npm run audit:duplicate-content -- --file=faq --json
```
Read-only dan advisory. Mencari kalimat yang sama di dua field berbeda dalam satu berkas sumber. Field SEO, schema, URL, `gallery`, `*_ref` dilewati. Tidak melihat render (itu `scripts/audit-duplicate-narrative.mjs` di jvto-web) dan tidak menangkap kemiripan makna tanpa kata sama.

## Temuan awal (2026-10-05, 64 berkas, ambang 0.7: 18 berkas, 42 pasangan)
- `travel-guide/faq.source.json`: 20 pasangan, pertanyaan ada di blok `faq-list` dan di `faq` level halaman. Akar data dari FAQ ganda yang di web sudah ditambal di render.
- `why-jvto/our-team*.source.json` (10 berkas): `content.payload.hero.lede` identik dengan `content.payload.bio.about`.
- `tours__from-surabaya__taman-safari-prigen-bromo-madakaripura-3d2n`: aktivitas hari 1 dan hari 2 identik (6 pasangan).
- `ijen-2d1n`, `ijen-papuma-tumpak-sewu-bromo-4d3n`: `marketing.highlightsBullets` identik dengan `marketing.uniqueSellingPoints`.
- Satu pasangan di `rijik-monthly-closure`, `markets/malaysia`, `policies/inclusions-exclusions`, `policies/privacy`.
- Destinasi (hanya muncul di `--min=0.5`): `highlight` mengulang `summary` (Papuma, Madakaripura); `answerFirst` mengulang `trail_details` dan fakta SE.35 (Ijen, Papuma).
- Butir konten lain yang sudah dicatat: judul Bromo mencetak "2, 329 meters" (spasi salah); dua kalimat kuda hampir sama di Madakaripura; teks budaya Bromo ada di Overview dan Practical; satu pertanyaan FAQ ada di dua set pada `/verify-jvto` (jawaban bisa berbeda, hati-hati paritas FAQ dan schema).

## Aturan keputusan per temuan
1. Petakan fakta di kedua tempat; tetapkan **satu tempat pemilik** per fakta. Lede (`answerFirst`) memegang fakta inti (ketinggian, akses, durasi, izin, musim); Overview memegang cerita dan latar; Practical memegang tindakan.
2. Di tempat bukan pemilik: hapus atau ganti rujukan. Jangan parafrase ulang.
3. Jangan menyentuh angka atau klaim hukum (NIB, TDUP, SE.35, SPRIN, tahun) tanpa memeriksa `credentials-and-public-evidence/trust-claims.json`. DEC-002: jangan mengisi tahun inkorporasi PT.
4. `answerFirst` di 17 kontrak PDP dikunci tes `scripts/test/pdp-answer-first.test.mjs`; jangan diubah tanpa menjalankan `npm run test:schema`.
5. Redaksi baru atau penghapusan yang mengubah makna: tanya pemilik dengan format rekomendasi + alasan awam + risiko.

## Urutan kerja
1. Jalankan audit, simpan keluaran sebelum mengubah apa pun (`> $TEMP/dupc-before.txt`).
2. Klasifikasi tiap temuan: akar B atau C (atau A, dioper ke jvto-web).
3. Perbaiki **satu jenis halaman per putaran**, satu commit per jenis: destinasi, lalu tur, travel-guide (FAQ), why-jvto (kru), policies, markets.
4. Setelah tiap putaran: `npm run audit:duplicate-content -- --group=<jenis>` harus turun; `npm run test:schema` hijau.
5. Setelah deploy: ukur ulang di produksi dan bandingkan dengan berkas "sebelum". Di jvto-web: `node scripts/audit-duplicate-narrative.mjs --prefix=<rute>`.
6. Catat aturan pemilik-per-fakta di `STATE/goals.json` atau `STATUS.yaml` agar tidak diangkat ulang.

## Biaya dan gerbang
- Setiap commit ke `main` ekosistem memicu deploy penuh dan revalidasi 294 rute jvto-web; gabungkan pekerjaan jadi sesedikit commit mungkin.
- Jangan deploy ekosistem berdekatan dengan deploy jvto-web (satu VPS).
- Push ke `main` adalah gerbang pemilik.
- Skrip audit dan dokumen ini sendiri belum menjalankan deploy khusus; mereka menumpang commit pertama.

## Di luar lingkup (jangan melebar)
Tag GTM dan TBT mobile, kecepatan halaman, desain hero, perubahan arsitektur sync/deploy.
