# CLAUDE.md: Batasan Agen, Paket Audit Konten 2026-12-08

Berlaku saat bekerja pada paket ini. Tidak menimpa `CLAUDE.md` root kedua repo; bila bentrok,
`jvto-web/.claude/rules/GLOBAL-CONSTRAINTS.md` menang, lalu `CLAUDE.md` root, lalu berkas ini.

## 0. Tujuan satu kalimat
Hilangkan narasi yang tumpang tindih dan alur pelanggan yang bolak-balik: tiap topik punya SATU rumah,
halaman lain hanya meringkas 1–2 kalimat dan menaut ke rumahnya. Semua fakta tetap tampil di rumahnya (tidak ada bukti dihapus).

## 1. Urutan baca wajib
1. `state/handoff-2026-12-07-gsc-drop.md` → `state/PRIORITIES.md` → `state/owner-preferences.md` → berkas ini → `TECH_SPEC.md` → `EXECUTION_PLAN.md`.

## 2. Keputusan pemilik untuk paket ini (2026-12-08, diucapkan di chat; catat di `goals.json`, jangan ditanyakan ulang)
| Butir | Keputusan | Akibat |
|---|---|---|
| A ulasan | Tetap konsolidasi (271 permalink → arsip). Tambah/perkuat tautan ulasan → halaman paket (opsi 3) | WS-5. Tidak ada noindex, tidak ada pengembalian permalink |
| B dua panduan | Ikuti data: 301 `rijik-monthly-closure` → `weather-and-closures`, `police-escort-for-groups` → `safety-on-tours` | WS-3. Mengganti keputusan `ia-audit-travel-guide-keeps-eleven-guides` |
| C Six Questions | Ikuti data: cabut dari `/policy/booking-payment-cancellation`, `/policy/inclusions-exclusions`, `/why-jvto/the-jvto-difference`; KTA cabut dari inclusions | WS-6. Mengganti `six-questions-block-stays-on-its-pages` (sebagian) |
| D `/id/` | JANGAN diubah | Tetap dipulihkan (`id-locale-restored`). Jangan 301 `/id/*`, jangan sentuh hreflang |
| E judul | Ikuti data: judul `/travel-guide` tanpa "Rulebook" | WS-3. Memenuhi `travel-guide-text-edits-by-approval` untuk halaman ini saja |
| F ijen-crater | Ikuti data: pangkas duplikasi lintas halaman, bukan blok jawabannya | WS-8. 22 blok dan id-nya tetap |
| G rating | JANGAN diubah | Tidak ada `aggregateRating` pada Organization (`org-rating-removed`) |
| Gaya | Detail rekomendasi tidak boleh disederhanakan | Setiap butir peta aksi audit ada tugasnya atau alasan tertulis kenapa dilewati |

### Default yang sudah dipilih agar agen tidak bertanya (pemilik boleh membatalkan satu per satu)
| ID | Pertanyaan | Default yang dijalankan |
|---|---|---|
| Q1 | Nomor versi kebijakan booking | JANGAN menulis "v5"/"v5.1" untuk dokumen itu (sumber tidak membuktikannya). Tulis "Last reviewed 2026-08-11" (dari `lastReviewed` sumber) |
| Q2 | Six Questions di halaman lain | Hanya 3 rute di atas dicabut; 10 rute lain tetap |
| Q3 | Review dengan `itemReviewed` = Person | Bila review punya `packageSlug`: `itemReviewed` = stub TouristTrip paketnya. Bila tidak: node Review dihilangkan dari JSON-LD, teks ulasan tetap tampil |
| Q4 | Pita `press-evidence`/`trust-stack` di hub /why-jvto | Dipertahankan |
| Q5 | Rute yang tetap memuat 3 kartu kepercayaan penuh | `/verify-jvto/*` dan `/contact`. Selain itu satu strip ringkas |
| Q6 | Suhu bibir kawah Ijen: "10–15°C" vs "5–8°C (Jul–Agu)" | Tidak diubah; tulis `state/fix-ready/ijen-rim-temperature-conflict.md` |
| Q7 | Teks tautan ulasan → paket | `packageName` dari `reviews.json` (bukan `packageAttribution`, yang hanya penanda inferensi) |
| Q8 | Halaman profil kru tipis (9/11 nol klik) | Tetap terindeks; perbaiki schema saja (tugas penguatan bukti > noindex) |

## 3. Aturan keras
- **Satu sumber**: teks/angka/nama/harga hanya di ekosistem (`*.source.json`, `*.product-contract.json`, `organization.json`, `governance.json`). jvto-web menampilkan; jangan mengetik salinan baru di web.
- Jangan edit berkas hasil render: `*.website-output.json`, `*.schema-output.json`, `manifests/`, `knowledge-feed/`, `public/llms.txt`. Ubah sumber → `npm run render:web-content` → `npm run render:llms` (urutan wajib). `JVTO_GENERATED_AT=<ISO>` dikunci sebelum render; selisih CRLF/LF: `git checkout -- 5-experience-engine/json-ld`.
- **Pindahkan dulu, hapus kemudian.** Konten unik di bagian yang akan dihapus wajib sudah ada di rumah tujuan (dikutip di pesan commit: 12 kata pertama + jumlah kata) SEBELUM penghapusan. Tidak ada fakta yang hilang.
- Teks dua salinan (`body_md` + blok terstruktur): edit keduanya. Sumber ber-overlay `i18n.id`: tulis ulang EN dan ID, periksa terjemahan, baru `node scripts/stamp-i18n-hash.mjs`.
- Fakta terkunci (jangan diubah): umur minimum Ijen 10; tiket TWA Ijen dipesan JVTO (bukan "izin taman"); CIT-002/CIT-003 belum terbit; SE.1658 ≠ SE.35; tidak ada masa berlaku surat sehat; skrining Ijen wajib semua tamu; tidak ada tahun inkorporasi PT; "Lifetime Package Credit"; "Tourist Police-Led" (label tile `police` dikunci tes); rating publik Google Maps saja; jumlah ulasan per platform, tidak dijumlah; angka hidup lewat `{TOKEN}`.
- Kontrak tur: bila perubahan mengubah tampilan/emit PDP, `lastReviewed` = tanggal hari ini. Hub: `meta.lastReviewed` + twin `content.payload.meta.lastReviewed` (+ `payload.lastReviewed`, `faq.payload.lastReviewed`).
- Tes baru ditambah MANUAL ke rantai `&&` `test:schema`. Format: `node:assert/strict`, asersi non-vacuous, baris akhir `console.log("<file>: all assertions passed")`. Gate baru wajib punya tes yang menyuntik cacat.
- Jangan ubah title/description batch 2026-12-02 yang sama sebelum ukur ulang 2026-12-16.
- Bila `check:single-home` melaporkan grup BARU, baseline tidak boleh dilonggarkan; baseline hanya boleh menyusut (`--write-baseline` hanya setelah penghapusan).

## 4. Gerbang (berhenti dan lapor; jangan lanjut)
1. Merge/push ke `main` (ekosistem) dan `live` (web) = deploy produksi → izin pemilik per kali, ekosistem dulu, web setelah deploy ekosistem hijau, tidak berdekatan (satu VPS).
2. **`.github/workflows/deploy-vps.yml`** (angka 55 rute CMS: kondisi dan pesan error, dua literal): hook memblokir edit agen. Agen menulis `state/audit-pack-2026-12-08/deploy-count.patch`; PEMILIK yang menerapkannya di PR yang sama dengan penghapusan 2 rute. Tanpa itu deploy ekosistem gagal di langkah hitung rute.
3. Kredensial, dependency baru/dibuang, penghapusan DATA/bukti, data pribadi pihak ketiga.
4. Tindakan di luar repo (GTM, GA4, Google Ads, DNS): hanya masuk daftar `O1–O6`, agen tidak mengerjakan.
Kerja di branch `claude/eloquent-newton-4xpox3` kedua repo. Push ke branch itu boleh; PR ready-for-review; subscribe aktivitas PR.

## 5. Disiplin kerja
- Satu tugas = satu commit atomik (pesan memuat ID tugas). Gagal dua kali → `git checkout -- <path>`, tulis `state/fix-ready/<id>.md`, lanjut.
- Ukur "sebelum" dari PRODUKSI sebelum merge (`state/qa/audit-pack-2026-12-08-before.json`); "sesudah" dari produksi sesudah deploy. `DONE` hanya dari bukti produksi; bukti lokal = `IN_PROGRESS`.
- Dampak GSC: jangan dinilai sebelum 2026-12-16 (trigger sudah ada) dan `DONE` GSC butuh ≥14 hari setelah tayang. P1-BBKSDA-HOME diukur ≥2026-12-24.
- Jumlah rute: sebelum paket CMS 55, indeks 341. Setelah WS-3: CMS 53, indeks 339, panduan 12→10 (hub + 9). Selain itu jumlah rute tidak boleh berubah.
- Cari dulu sebelum bertanya (`goals.json`, `git log`, `git grep -n -F`). Klaim "tidak ada" butuh dua variasi pencarian.
- Setiap laporan ditutup `## Urgent Next Steps` (🔴/🟡/🟢 atau "Tidak ada urgent next steps").
