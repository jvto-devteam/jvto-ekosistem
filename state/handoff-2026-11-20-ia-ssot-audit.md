# Handoff 2026-11-20: tindak lanjut audit IA & SSOT (rencana tunggal P1–P5)

**Hasil:** nama menu why-jvto dan policy kini satu sumber dan live. Narasi bertumpuk terukur dan ternyata besar pada tingkat topik: 49 dari 69 halaman memuat satu topik di 3 bagian atau lebih. Pembersihannya belum dikerjakan karena berarti menghapus teks halaman; usulannya menunggu jawaban pemilik di `state/qa/ia-ssot-audit-2026-11-20/approval-list.md`.

Urutan kerja: keputusan `single-execution-order-2026-11-20`. Bukti dan alat: `state/qa/ia-ssot-audit-2026-11-20/`.

## Live (terukur di produksi 2026-11-20)

| Hal | Sebelum | Sesudah |
|---|---|---|
| `/privacy-policy` | 404 | 308 → `/policy/privacy` (jvto-web `df868287`) |
| Menu why-jvto dan policy | 5 larik diketik di web, saling beda | dibaca dari `meta.navLabel` (ekosistem `22b46486`, jvto-web `161858d3`) |
| "Why JVTO overview" di halaman kru | 1 | 0 |
| Footer `/why-jvto/community-standards` | "Community & Guides" | "Community Standards" |
| Paragraf ringkasan `/why-jvto` di bawah dua judul | 2 | 1 |
| Halaman lain yang berubah (69 diukur) | | 0 |

## Narasi bertumpuk: dua ukuran, dua jawaban

- **Kemiripan kalimat** (`tools/stacking-live.mjs`, 69 halaman): 2 pasangan persis, 64 mirip. Kecil. Alat ini tidak membaca hero, `div`/`span`, dan blok di bawah 8 kata, dan tidak bisa melihat topik yang ditulis ulang dengan kata lain (kemiripan 0,12–0,35, ambang 0,6).
- **Topik per bagian** (`tools/topic-stacking.mjs`, 69 halaman, hero ikut): 49 halaman, 125 pasangan halaman-topik dengan 3 bagian atau lebih; 115 di luar halaman pemilik topik; 58 di halaman tur. Contoh: tiap halaman tur ber-Ijen menyebut skrining kesehatan di 11–12 dari ±35 bagian. Ini ukuran yang menjawab keluhan pemilik. Polanya kata kunci, jadi angka per halaman adalah batas atas.
- `audit:render-quality` (88 rute; beranda tidak terukur di run itu): 32 blok persis di 20 rute, hampir semuanya label dan judul kartu.
- Sumber: `check:single-home` 0 kelompok baru. Kalimat di dua field dalam satu file: 2 sumber halaman dan 17 kontrak produk.

## Terukur lainnya

- `/verify-jvto`: 5 rute cocok di tiga lapis. Dugaan `propertyID` "registry_url"/"value": 0 di schema-output, 0 di JSON-LD produksi.
- Tolok ukur fakta (`node scripts/ai-benchmark.mjs`, 40 pertanyaan, isi `<main>` saja): di halaman 92,5%, JSON-LD 85%, llms.txt 75%, fakta kritis hilang 0. Tiga yang tidak terbaca: dua judul halaman pasar (judul memakai akhiran "| JVTO" yang tidak tercetak di halaman) dan email di `/contact` (tercetak, tetapi disamarkan Cloudflare untuk pembaca tanpa JavaScript).
- GA4 dasar 90 hari: `metrics-baseline-2026-11.json`. Search Console tidak terukur (403).

## Kelemahan yang diketahui dari review (belum ditutup)

- Tes penjaga menu (`scripts/travel-guide-routes.test.ts` di jvto-web) tidak dijalankan CI maupun deploy, dan polanya hanya menangkap bentuk `href` lalu `label`. Menambahkannya ke `ci.yml` butuh izin pemilik (workflow tidak boleh diubah tanpa itu).
- Bila ekosistem tidak terjangkau saat build atau regenerasi, menu why-jvto, policy, dan kolom footer "About JVTO" kosong tanpa galat. Sebelumnya larik itu konstanta.
- Layout kini membaca 10 halaman tambahan dan indeks rute per render.
- Nama halaman masih diketik di beberapa tempat: bilah bawah footer ("Privacy Policy", "Policies"), tautan Navbar "Why JVTO", breadcrumb kru.
- `aria-current` tidak dipasang di menu policy dan menu halaman kru (sudah begitu sebelum perubahan ini).
- Menu belum diperiksa di lima lebar layar.

## Jangan diulang

- Jangan bangun `ssot-entities-and-rules.json` atau `page-registry.json` rancangan audit.
- Jangan kerjakan "rule drift" audit: tiga dari empat kontradiksinya sudah hilang (`e1-recheck-results.md`).
- Jangan menyimpulkan penumpukan dari kemiripan kalimat saja.
- Di luar cakupan: Sesi C handoff 2026-11-19, `tour-pdp-v2`, gerbang deploy `/policy`.

## Cara mengukur ulang

```bash
cd /d/jvto-ekosistem && Q=state/qa/ia-ssot-audit-2026-11-20 && node $Q/tools/topic-stacking.mjs $Q/stacking/routes-nonreview.txt $Q/stacking/topic-stacking-after.json
cd /d/jvto-ekosistem && node scripts/ai-benchmark.mjs
```

GA4: laporan yang sama pada atau sesudah 2026-12-18.

## Satu keputusan yang dibutuhkan

Jawab butir A1–A8, B1–B3, C1–C2 di `approval-list.md`, dan lakukan D1. A1 berdampak paling besar: satu perubahan templat untuk 15 halaman tur.
