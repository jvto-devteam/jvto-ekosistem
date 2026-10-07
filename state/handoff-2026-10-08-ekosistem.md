# Handoff sesi ekosistem, 2026-10-08

**Sesi berikutnya WAJIB membaca file ini di awal, sebelum menanyakan apa pun ke owner soal state proyek.** Aturan kerja permanen: `CLAUDE.md`, bagian "Working rules". Handoff sebelumnya (`handoff-2026-10-06-ekosistem.md`) tetap berlaku untuk item yang tidak disebut di sini.

Label: [terukur] = dijalankan dan dilihat hasilnya 2026-10-08; [terbaca] = dibaca dari kode/dokumen; [dugaan] = BELUM DIVERIFIKASI.
Perintah dijalankan dari `D:\jvto-ekosistem` (Git Bash).

## 1. Selesai dan live

Tiga commit di-push ke `main`. Deploy `37677010059` (untuk `8d85c4ff`) dan `37682243337` (untuk `d2e95392`) sama-sama `success`, termasuk langkah revalidate jvto-web.

| Commit | Isi | Bukti |
|---|---|---|
| `8d85c4ff` | `render-web-content-sources.mjs:261` menulis path `source` dengan `/` (di Windows sebelumnya backslash di 102 entri `source-output-map.json`). | [terukur] render ulang: 0 baris berbackslash; `/health` 200. |
| `045a556b` | "Lifetime Travel Credit" → "Lifetime Package Credit" di klausa force majeure Day 1 (`policies/booking-payment-cancellation.source.json` dan `.json` saudara, plus output). Dua tes penjaga baru di rantai `test:schema`: `retired-terms.test.mjs`, `render-path-normalisation.test.mjs`. | [terukur] tes merah dulu (tepat 1 temuan), lalu hijau; live `/policy/booking-payment-cancellation`: "Travel Credit" 0, "Package Credit" 40. |
| `d2e95392` | `5-experience-engine/seo-metadata/page-metadata-index.json` dihapus, `seo_metadata_ref` dihapus dari 17 kontrak produk, entri `source_trace` yang menunjuk file itu dihapus dari 20 source; output dirender ulang. Menutup `PAGE_METADATA_INDEX_STALE`. | [terukur] `test:review-schema` dan `test:schema` exit 0; `validate:schema` 318 route 0 pelanggaran; 0 sisa referensi. |

Alasan hapus index: salinan hasil ekstraksi-balik dari jvto-web `75a21d11` (2026-08-11), bertentangan dengan keputusan arsitektur bahwa `*.source.json` satu-satunya sumber. Live cocok dengan sumber di 8 dari 8 route yang dibandingkan [terukur]. Jangan buat ulang index terpisah; rincian di `state/goals.json` keputusan `page-metadata-index-removed`.

Drift `drift-reviewCount-at-id-pdp-why-jvto-reviews` ditutup di `state/goals.json`: setelah `git pull` ke `21d6cbb5`, render ulang hanya beda `generated_at` [terukur]. Akar tidak di-bisect [dugaan: masuk lewat commit sync `5b7a5cf9`/`21d6cbb5`].

## 2. Langkah berikutnya di ekosistem

### 2.1 Panjang meta description dan judul (butuh persetujuan teks owner)
[terukur 2026-10-08] 8 description >160 karakter: `verify-jvto` (260), `why-not-unlicensed-ijen-operator` (225), `booking-payment-cancellation` (215), `home` (199), `ijen-medical-checkup-requirement` (190), `press-recognition` (171), `blog/index` (161), `our-story` (161). 5 judul >65 karakter. Semua halaman sudah punya `answerFirst`.
Langkah: (1) tulis draf Inggris ≤155 karakter ke `state/meta-length-proposals.md`, klaim kredensial tidak diubah; (2) owner menyetujui; (3) terapkan ke source (kedua salinan bila ada `body_md`); (4) `render:web-content` lalu `render:llms`; (5) tambah `scripts/test/meta-length.test.mjs` (description ≤160, title ≤65) ke rantai `test:schema` secara manual; (6) tes, commit, push.
Aturan: ini redaksi, jangan terapkan tanpa persetujuan.

### 2.2 Tetap ke owner (tidak berubah)
- E5 `sip-document-personal-data`, E6 (tur excluded di sitemap, kapasitas kendaraan): lihat handoff 2026-10-06 bagian 2.3 dan 2.4. Syarat (a) "murni teknis" gagal.

## 3. Urutan sesi jvto-web (repo terpisah, setelah langkah di atas aman)
1. **C0:** `git fetch --all && git status`; handoff lama menyebut 12 file berubah; `git pull --ff-only` bila bersih.
2. **C1, istilah pensiun di kode jvto-web [terukur: "Travel Credit" ada di 6 file]:** `src/constants.ts`, `src/lib/schemas/entityGraph.ts`, `checkout/CheckoutInner.tsx`, `tours/from-bali/page.tsx`, `tours/from-surabaya/page.tsx`, `blog/why-not-unlicensed-ijen-operator/page.tsx`. Pisahkan teks tayang dari komentar/kunci data; sampel live (`/policy`, tour PDP, FAQ) sudah 0.
3. **C2, `verify-jvto-propertyid-leaks-field-name`:** `grep -rn "registry_url" /d/jvto-web/src`. Ekosistem 0 hit [terukur 2026-10-06]; akar diduga di jvto-web [dugaan].
4. **C3 (W2):** judul "Rendered from ecosystem content." di `src/app/(website)/policy/page.tsx:230`; opsi di `docs/handoff-jvto-web-duplicate-render.md` bagian 1; pilihan = keputusan owner.
5. **C4 (W1):** commit tooling `audit-render-quality` dengan resep skill `lanjut-render-quality`; baca dulu diff `CLAUDE.md`/`STATUS.yaml`.
6. **C5:** di `jvto-web/STATUS.yaml` tutup `PAGE_METADATA_INDEX_STALE` (diselesaikan `d2e95392`) dan putuskan `EKOSISTEM_COMMITTED_OUTPUTS_STALE` (output ter-commit dipertahankan, di-refresh lewat sync workflow).
7. Deploy jvto-web terakhir dan terpisah dari push ekosistem; tunggu deploy ekosistem sukses dulu.

## 4. Catatan kerja
- Setelah render, 300+ file hanya beda `generated_at`: jangan commit; restore dengan daftar file eksplisit. Hanya commit file yang punya baris berubah selain `generated_at` (cek `git diff -U0 | grep -v generated_at`).
- Render di Windows sekarang menghasilkan path `/` (fix `8d85c4ff`); tetap diperiksa oleh `render-path-normalisation.test.mjs`.
- Sebelum push: `git fetch --all`, `gh run list` di ekosistem dan jvto-web (tidak ada `in_progress`), satu repo dulu, `curl -sI https://ekosistem.javavolcano-touroperator.com/health` setelah deploy.
- Temuan yang ditarik: dugaan bahwa `website_output_ref`/`json_ld_ref` di kontrak produk menunjuk file tak ada salah [terukur: 17 dari 17 ada].
- `scripts/migrate-web-content-to-source.mjs` masih menyebut path index yang sudah dihapus; aman karena memakai `readJsonIfExists`, skrip sekali jalan, dibiarkan.
