# Handoff 2026-11-20: tindak lanjut audit IA & SSOT (rencana tunggal P1–P5)

**Hasil:** audit luar dijejak, diukur ulang dan diputuskan; narasi bertumpuk diukur di situs tayang; nama menu why-jvto dan policy pindah ke sumber ekosistem. Yang tersisa hanya butir yang butuh kata pemilik: `state/qa/ia-ssot-audit-2026-11-20/approval-list.md`.

Urutan kerja ditetapkan keputusan `single-execution-order-2026-11-20`. Semua bukti dan alat: `state/qa/ia-ssot-audit-2026-11-20/`.

## Live

| Hal | Sebelum | Sesudah |
|---|---|---|
| `/privacy-policy` | 404 | 308 → `/policy/privacy` (jvto-web `df868287`) |
| `page.navLabel` untuk why-jvto dan policy di API ekosistem | tidak ada | ada (ekosistem `22b46486`, run 44753354264) |
| Menu why-jvto dan policy di web | 5 larik diketik, saling beda | lihat "Status jvto-web" di bawah |
| Paragraf ringkasan `/why-jvto` di bawah dua judul | 2 kali | lihat "Status jvto-web" di bawah |

## Terukur (angka)

- **Narasi bertumpuk di produksi, 69 halaman non-ulasan:** 2 pasangan persis, 64 pasangan mirip (51 di `/why-jvto/our-team`: kutipan ulasan kru dalam dua bentuk), 43 judul berulang (nama destinasi di PDP). `audit:render-quality` pada 88 rute: 33 blok persis di 20 rute, hampir semuanya label dan judul kartu.
- **Sumber:** `check:single-home` 0 kelompok baru; dalam satu file hanya 2 sumber halaman punya kalimat di dua field.
- **Bacaan:** penumpukan tingkat kalimat sudah kecil. Yang tersisa adalah pengulangan tingkat topik dan satu render ganda di web; daftarnya di `approval-list.md` bagian A.
- **`/verify-jvto`:** 5 rute cocok di tiga lapis. Dugaan `propertyID` "registry_url"/"value" tidak terbukti: 0 di schema-output, 0 di JSON-LD produksi.
- **Tolok ukur fakta** (`node scripts/ai-benchmark.mjs`, 40 pertanyaan): di halaman 97,5%, fakta kritis hilang 0. Rincian per kategori dan JSON-LD/llms.txt: `fact-benchmark-2026-11-20.json`.
- **GA4 dasar 90 hari:** `metrics-baseline-2026-11.json`. Search Console tidak terukur (403).

## Belum diverifikasi

- Menu web di lima lebar layar (320/375/390/768/1280) dan jalur cadangan tanpa ekosistem.
- Klaim audit tentang zonasi CTA dan urutan section: tidak ada alat ukurnya.
- Ukur ulang GA4: jalankan laporan yang sama pada atau sesudah 2026-12-18.

## Jangan diulang

- Jangan bangun `ssot-entities-and-rules.json` atau `page-registry.json` rancangan audit.
- Jangan kerjakan "rule drift" audit: tiga dari empat kontradiksinya sudah hilang (`e1-recheck-results.md`).
- Pilot travel-guide sudah ditutup; P4, P7, P8 tidak dilanjutkan.
- Di luar cakupan dan tidak disentuh: Sesi C handoff 2026-11-19, `tour-pdp-v2`, gerbang deploy `/policy`.

## Cara mengukur ulang

```bash
cd /d/jvto-ekosistem && node state/qa/ia-ssot-audit-2026-11-20/tools/stacking-live.mjs state/qa/ia-ssot-audit-2026-11-20/stacking/routes-nonreview.txt <keluaran.json>
cd /d/jvto-ekosistem && node scripts/ai-benchmark.mjs
```

## Satu keputusan yang dibutuhkan

Jawab butir A1–A5, B1–B3, C1–C3 di `approval-list.md`, dan lakukan D1 (akses Search Console).
