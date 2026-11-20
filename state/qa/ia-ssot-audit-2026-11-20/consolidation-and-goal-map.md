# Konsolidasi, pain point, peta tujuan dan struktur eksekusi

Tanggal: 2026-11-20. Dasar: seluruh pengukuran sesi ini (`.audit/`), `state/goals.json` (41 keputusan, 15 backlog), handoff `state/handoff-2026-11-19-brief-v1.3.md`, dan cek live lima URL hari ini.

Tanda: **[terukur]** dijalankan dan dilihat; **[dugaan]** belum diverifikasi.

## 1. Kesimpulan

Audit IA & SSOT (20 Nov) bukan proyek baru. Hampir semua mekanisme yang ia rancang sudah ada dan berjalan di `jvto-ekosistem` dengan nama lain. Nilai nyata audit ada di tiga hal yang repo belum punya: (a) data GSC/GA4 per halaman, (b) empat keputusan struktur yang belum diputuskan, (c) daftar klaim kontradiksi yang belum diukur ulang sejak perbaikan 19 Nov.

Jadi cara pakai yang efektif: perlakukan audit sebagai **daftar hipotesis yang diuji dengan alat yang sudah ada**, bukan sebagai rancangan untuk dibangun.

## 2. Apa yang sekarang diketahui

### Lima badan pengetahuan

| Badan | Sifat | Isi | Kunci |
|---|---|---|---|
| Audit IA & SSOT (20 Nov) | Hipotesis | 3 klaster, 26 halaman, metrik GSC/GA4, rancangan 4 pilar | `Page_ID` |
| Brief v1.3 (19 Nov) | Hipotesis + bukti crawl | 345 URL, 26 keluarga, 16 temuan; Sesi A dan B sudah live | `F01–F26`, `P01–P16` |
| `jvto-ekosistem` | Kebenaran | 52 sumber halaman, 339 rute, registri fakta, 41 keputusan | rute |
| `jvto-web` | Perender | 42 `page.tsx`, 2 lapis redirect, 25 pembaca | rute |
| `.audit/` sesi ini | Peta | silang 26 Page_ID ke kedua repo, 3 peta Archify | `Page_ID` ↔ rute |

### Padanan rancangan audit dengan yang sudah ada [terukur]

| Audit merancang | Sudah ada di repo |
|---|---|
| `ssot-entities-and-rules.json` (satu pemilik per aturan) | `1-…/fact-review-and-ownership/fact-registry.json` + `npm run reconcile:facts` |
| Guardrail 2 "kapsul rujukan, anti salin-tempel" | `npm run check:single-home` + baseline per keluarga yang hanya boleh menyusut |
| `page-registry.json` (kontrol per halaman) | `route-output-index.json` + `meta.scope {answers, notHere}` di tiap sumber + `.claude/rules/page-families.md` |
| Guardrail 5 "UI dan schema dari satu sumber" | keputusan `web-renders-never-authors` + `verify-live-parity.mjs` |
| Tab 6 "Execution & Proof Log" | `state/handoff-*.md` + `state/qa/` + `goals.json` |
| Workstream travel-guide | keputusan `travel-guide-pilot-order` (2026-10-18), urutan P0–P8 |
| Aturan penutupan/credit satu teks | `closure-remedy-single-rule.test.mjs` (live 19 Nov) |

Yang **tidak** ada padanannya: metrik GSC/GA4 per halaman (Tab 1), scorecard GEO mingguan (Tab 7, kosong), silang `Page_ID` ↔ keluarga ↔ rute (Tab 5, kosong; kini terisi oleh `page-id-map.json`).

### Keadaan 26 halaman [terukur]

- 22 cocok di ketiga lapis.
- TG-11, TG-12: live 200, punya sumber sendiri; audit ingin 301. Keputusan `travel-guide-pilot-order` menyebut "hub plus 11 guides".
- WHY-07: live 308 ke `/verify-jvto`. Sudah selesai; audit belum mencatatnya selesai.
- POL-05 `/privacy-policy`: live **404**. Audit mencatat 17 sesi GA4 dalam 90 hari.

## 3. Pain point, pola dan detail

### PP1. Rencana paralel menumpuk, eksekusi tidak tercatat di tempat yang sama

- **Detail [terukur].** Dalam empat hari ada brief v1.1 (17 Nov), v1.2 (18 Nov), v1.3 (19 Nov) dan audit (20 Nov), ditambah master plan 12 Okt dan pilot travel-guide 18 Okt. Tab 5–7 audit kosong; di brief, 26 kontrak berstatus `not-installed`, 44 skenario `specification-not-executed`, `aiBenchmarkExecuted: false`.
- **Pola.** Tiap dokumen baru memetakan ulang situs dari nol dan menghasilkan rancangan; hasil kerja yang sudah live tidak mengalir balik ke dokumen berikutnya.
- **Akibat.** Audit 20 Nov mengangkat kontradiksi aturan (gangguan penerbangan, transfer credit) yang menurut handoff 19 Nov sudah disamakan sehari sebelumnya. Apakah temuan audit masih berlaku: [dugaan], belum diukur ulang.

### PP2. Tidak ada kunci bersama antar dokumen

- **Detail [terukur].** Empat sistem penomoran untuk benda yang sama: `Page_ID` (TG/WHY/POL), `F01–F26`, label `FILE 004/005/006`, dan rute. Angka 26 dipakai untuk dua himpunan berbeda. Seri G muncul empat kali dengan arti berbeda (tugas ini G1–G6, brief G1–G7, v1.2 G1–G10, plan 19 Nov G1–G8). `L1–L4` (lapis) bertabrakan dengan `L1–L7` (langkah).
- **Pola.** Tiap alat/penulis membuat kosakata sendiri. Repo sendiri memakai satu kunci: rute.
- **Akibat.** Setiap serah-terima butuh penerjemahan; tugas hari ini menghabiskan satu fase hanya untuk menyamakan istilah.

### PP3. Dokumen luar ditulis terhadap repo bayangan

- **Detail [terukur].** Audit menyebut `next.config.js`, dua file JSON baru, dan tidak menyebut `jvto-ekosistem`. Instruksi tugas menyebut `app/[lang]`, "9 cek", dashboard Archify. Tidak satu pun ada dalam bentuk itu.
- **Pola.** Penulis dokumen melihat halaman live, bukan repo; rancangan teknisnya menebak.
- **Akibat.** Bila dijalankan harfiah, hasilnya SSOT kedua yang bersaing dengan yang sudah ada.

### PP4. Rencana dan keadaan tercampur dalam satu kolom

- **Detail [terukur].** `Rekomendasi_Migrasi` dan "Redirect 301 permanen ke …" ditulis sebagai fakta di baris yang sama dengan metrik aktual. WHY-07: docx 01 bilang "hapus", workbook bilang 301, live sudah 308. TG-11/12: rencana 301, live 200.
- **Pola.** Tidak ada kolom status eksekusi; pembaca tidak bisa membedakan "sudah", "akan", "diusulkan".

### PP5. Fakta dikelompokkan dua cara

- **Detail [terukur].** Audit mendaftar fakta per halaman; ekosistem menyimpannya per pemilik. Dari 91 token audit, 22 tidak ada di file halaman tetapi ada di file lain domain 1.
- **Pola.** Verifikasi per halaman selalu tampak "kurang" padahal faktanya ada di rumahnya.
- **Akibat.** Audit berikutnya akan terus melaporkan "fakta hilang" palsu kecuali diuji lewat registri fakta, bukan lewat file halaman.

### PP6. Angka bergerak dibekukan di dokumen

- **Detail [terukur].** Ulasan: audit 256, brief 271, indeks ekosistem 271. Google 206 dan Trustpilot 4,8 (63) ditulis dengan tanggal verifikasi di sel audit.
- **Pola.** Sama dengan yang sudah dicatat `STALE-FACTS-CHECKLIST.md`: angka ulasan berubah tiap sync.

### PP7. Sisa penulisan di sisi web dalam cakupan 26 halaman

- **Detail [terukur].** Daftar navigasi why-jvto ditulis di 3 file web, policy di 2 file; Footer dan Navbar memuat href tertulis; `why-jvto/page.tsx` punya string cadangan. Travel-guide sudah membaca dari ekosistem.
- **Pola.** Keluarga yang sudah dipilot (travel-guide) bersih; yang belum dipilot masih membawa pola lama.

### PP8. Potret dan artefak tersebar

- **Detail [terukur].** jvto-web lokal ada di cabang fitur, bukan `live`. Brief dan audit tinggal di `Downloads`. Di repo ada empat folder untracked (`.audit/`, `.archify/`, `.tmp.driveupload/`, `state/redesign-validation/`). Skrip pengukur sesi ini awalnya hanya ada di folder sementara (kini disalin ke `.audit/tools/`).
- **Pola.** Hasil analisis tidak punya rumah tetap, jadi hilang atau dibuat ulang.

## 4. Pengelompokan tujuan

Tujuan dari audit (North Star + 4 sub-goal), brief v1.3 (G1–G7) dan keputusan repo, digabung menjadi enam kelompok.

| Kelompok | Tujuan | Datang dari | Alat ukur yang sudah ada | Celah |
|---|---|---|---|---|
| T1 Satu kebenaran | Tiap fakta dan aturan satu pemilik; tidak ada rule drift | Audit North Star, brief G3, `web-renders-never-authors` | `reconcile:facts`, `check:single-home`, `closure-remedy-single-rule` | Klaim kontradiksi audit belum diukur ulang |
| T2 Struktur bersih | Tiap pertanyaan satu halaman; URL lama tertangani | Audit 4 pilar, brief G1 | `route-output-index`, `verify:live --sitemap` | 4 keputusan struktur terbuka |
| T3 Terbaca AI dan penelusuran | Jawaban dulu, JSON-LD selaras, AI tidak mengarang | Audit GEO, brief G5–G6 | `validate:schema`, `verify-live-parity`, llms.txt | Benchmark AI belum pernah dijalankan |
| T4 Jalur keputusan tamu | Pilihan paket jelas, CTA tidak bertabrakan | Audit Tab 4, brief G2, G7 | belum ada | Tidak ada ukuran sama sekali |
| T5 Bukti dan ukuran | Tracking bersih, angka sebelum–sesudah | Audit Tab 1/7, brief gerbang A/B/C | `state/qa/` pola before/after | Scorecard kosong; metrik audit tidak masuk repo |
| T6 Tata kelola kerja | Satu kosakata, satu backlog, satu tempat status | Tersirat di semua; keluhan pemilik di catatan kerja | `goals.json`, handoff | Tidak ada silang ID; dokumen luar tidak didaftarkan |

T6 bukan tujuan situs, tetapi tanpanya T1–T5 terus dikerjakan ulang (PP1, PP2).

## 5. Rekomendasi: bentuk, peran, tempat, perlakuan

Hanya yang mengubah hasil. Tiap baris menyebut pain point yang ditutupnya.

| Data | Bentuk | Dipakai sebagai | Disimpan di | Perlakuan | Menutup |
|---|---|---|---|---|---|
| `page-id-map.json` | JSON hasil skrip | **Tabel silang resmi** `Page_ID` ↔ keluarga F ↔ rute ↔ sumber ↔ `page.tsx` ↔ status | `1-…/fact-review-and-ownership/page-crosswalk.json`, di samping `fact-registry.json` | Dibuat skrip, tidak diedit tangan; menyimpan hash kedua repo; satu tes di rantai `test:schema` memastikan tiap rute masih ada | PP2, PP8 |
| Skrip `g1`, `g5`, `xlsx` | 3 file `.mjs` | **Pengukur ulang** tiap ada audit/brief baru | `scripts/audit/` | Dijalankan sebelum dokumen luar boleh masuk backlog | PP1, PP3 |
| Workbook audit Tab 1–4 | JSON hasil ekstrak (`audit-sheets.json`) | **Masukan L1**: hipotesis + metrik dasar | `state/qa/ia-ssot-audit-2026-11-20/` | Baca-saja, bertanggal, tidak pernah jadi sumber konten; biner docx/xlsx tetap di luar repo | PP4, PP6 |
| Metrik GSC/GA4 per halaman | Bagian dari JSON di atas | **Angka "sebelum"** untuk perubahan struktur | sama | Dipakai hanya sebagai pembanding; angka sesudah diukur ulang, bukan disalin | T5 |
| `layer-trace.md`, `handover-report.md` | Markdown | **Bukti sesi** | `state/qa/ia-ssot-audit-2026-11-20/` + ringkasan di `state/handoff-2026-11-20-*.md` | Historis; tidak diperbarui, diganti jejak baru | PP8 |
| Klaim audit yang lolos uji | Entri backlog | **Pekerjaan** | `state/goals.json` → `backlog[]`, satu id `ia-ssot-audit-2026-11-20` | Hanya klaim berstatus terukur yang masuk; yang gugur dicatat gugur | PP1, PP4 |
| Peta Archify (HTML) | Tampilan | **Alat baca**, bukan data | Tidak di-commit; IR-nya ikut `state/qa/` | Dibuat ulang dari tabel silang; kedaluwarsa begitu salah satu repo berubah | PP8 |

Tiga aturan perlakuan yang menyertainya:

1. **Status berlaku hanya untuk potretnya.** Tiap status membawa hash `jvto-ekosistem` dan `jvto-web`. Commit baru pada input membuatnya basi; ukur ulang, jangan kutip.
2. **Jangan bangun `ssot-entities-and-rules.json` dan `page-registry.json`.** Fungsinya sudah dijalankan `fact-registry.json`, `check:single-home` dan `route-output-index.json`. Membangunnya membuat SSOT kedua (PP3).
3. **Fakta diuji lewat registri fakta, bukan lewat file halaman** (PP5).

Biaya yang perlu diketahui: menyimpan ke path terlacak berarti commit ke `main` ekosistem, dan itu memicu deploy penuh. Gabungkan dengan perubahan nyata berikutnya; jangan push sendirian.

## 6. Peta tujuan

```
T6 Tata kelola kerja  ──►  membuat T1–T5 tidak dikerjakan ulang
        │
        ▼
T1 Satu kebenaran  ──►  T2 Struktur bersih  ──►  T3 Terbaca AI/penelusuran
        │                      │                          │
        └──────────────────────┴──────────►  T5 Bukti dan ukuran  ◄── T4 Jalur keputusan tamu
```

- T1 sebelum T2: memindah atau menggabung halaman sebelum pemilik fakta jelas memindahkan duplikasi, bukan menghapusnya.
- T2 sebelum T3: schema dan answer-first dihitung per rute; rute harus final dulu.
- T5 menyertai semuanya: angka "sebelum" disimpan sebelum perubahan, karena sesudah deploy tidak bisa diukur ulang.
- T4 terakhir dan paling lemah buktinya: belum ada alat ukur.

## 7. Struktur eksekusi

| Tahap | Tujuan | Keluaran | Selesai bila | Sentuh produksi |
|---|---|---|---|---|
| E0 Kunci | T6 | Tabel silang + skrip + JSON audit di path tetap; satu entri backlog; handoff | Tes tabel silang hijau; `goals.json` memuat id audit | Tidak (ikut commit berikutnya) |
| E1 Ukur ulang | T1 | Tiap klaim kontradiksi audit berstatus terukur | `check:single-home`, `reconcile:facts`, tes closure dijalankan; hasil per klaim tertulis | Tidak |
| E2 Putuskan | T2 | Empat keputusan tercatat di `decisions[]` | Pemilik menjawab satu putaran | Tidak |
| E3 Kerjakan | T1–T3 | Perubahan per keluarga, sumber dulu lalu render | Rantai tes hijau; angka "sebelum" tersimpan | Ya, dengan persetujuan push |
| E4 Buktikan | T5 | Angka sesudah di produksi; paritas live | `verify:live --sitemap` dan paritas hijau; ukuran yang membedakan tertulis | Baca saja |

### E1: klaim audit yang diukur ulang

Empat kontradiksi di docx 01 §2: redaksi gangguan penerbangan (POL-02 vs TG-06); Document Precedence 5 tingkat vs 4 tingkat vs tanpa urutan; transfer Lifetime Package Credit (beranda vs policy); blok "Six Questions" di 4 URL. Handoff 19 Nov menyatakan tiga yang pertama sudah disamakan; belum ada pengukuran yang memisahkan mana yang masih berlaku.

### E2: empat keputusan, dengan rekomendasi

| Keputusan | Rekomendasi | Alasan | Risiko bila salah |
|---|---|---|---|
| TG-11, TG-12: gabung (301) atau tetap | **Tetap** | Keputusan 2026-10-18 menetapkan hub + 11 panduan; tiap halaman punya sumber dan `scope` sendiri; duplikasi sudah dijaga `check:single-home`. Live 200. | Dua halaman tipis tetap terindeks (35 dan 58 sesi/90 hari, 0 klik GSC) |
| POL-05 `/privacy-policy` → `/policy/privacy` | **Buat redirect** | Live 404 hari ini; audit mencatat 17 sesi/90 hari mendarat di sana. Satu baris di `next.config.ts`. | Hampir nol; ini satu-satunya 301 baru, dan guardrail jvto-web "no new 301s" butuh izin Anda |
| `/verify-jvto` masuk cakupan | **Ya, sebagai keluarga berikutnya** | Audit menjadikannya pilar 2 tetapi tidak memberinya Page_ID; ia rumah bukti bagi klaim di 3 klaster lain | Cakupan melebar sebelum 3 klaster pertama ditutup |
| `noindex` untuk `/why-jvto/reviews/[id]` (usul audit) | **Tidak** | Aturan kerja Anda: bukti dimaksimalkan, tidak dipangkas; 271 halaman ulasan adalah korpus E-E-A-T | 160 dari 171 URL terindeks nol klik tetap memakai anggaran crawl |

### Yang tidak direkomendasikan dikerjakan

- Membangun dua file JSON rancangan audit (lihat §5).
- Menjalankan peta jalan 8 minggu audit sebagai proyek tersendiri: Fase 1–2-nya bertumpang dengan Sesi A/B brief v1.3 yang sudah live.
- Memperluas tabel silang ke 345 URL sebelum E1–E2 selesai.

## 8. Yang belum diukur

- Apakah empat kontradiksi audit masih ada di live setelah 19 Nov.
- Klaim audit non-struktur: duplikasi lintas klaster, batas peran MECE, urutan heading, zonasi CTA.
- `jvto-web` cabang `live`; yang dipotret cabang lokal `fix/pdp-itinerary-first`.
- Pemeriksaan visual ketiga peta Archify.
