> ARSIP per 2026-10-21: sejarah saja. Item terbuka dari berkas ini harus ada di STATUS.yaml (web) atau state/goals.json (ekosistem); daftar kerja aktif: web state/handoff-2026-10-21-typed-text-all-families.md.

# Handoff ekosistem 2026-10-11: pembersihan ronde 2 (sesudah penghapusan 46 file asli)

Label: [terukur] dijalankan dan dilihat sesi ini; [dugaan] belum diverifikasi. Jangan ulangi yang sudah selesai di bawah.

## 0. Keadaan
- Tiga commit lokal di atas `3ec7e4f8`, BELUM di-push: `d0ae91a8` (46 file asli + skrip migrasi + penjaga), `2db154fa` (angka live yang diketik tangan, URL atraksi 404, penjaga entry-point, CI llms.txt), `d4753882` (kembaran basi, rentang MPV, catatan migrasi palsu). Satu commit docs menyusul untuk `goals.json` dan handoff ini.
- Sebelum push: `git fetch --all`, `gh run list` di ekosistem dan jvto-web (tidak ada `in_progress`). Deploy akan PENUH. Sesudahnya: `curl -sI https://ekosistem.javavolcano-touroperator.com/health`, `/llms.txt`, satu `/api/file?path=...organization.json`; di situs: `/markets/malaysia`, `/why-jvto/our-story`, `/tours/from-bali/bromo-ijen-3d2n` (meta tidak lagi memuat "4.8★" dan "4.05M"), `/policy/inclusions-exclusions` (baris "1–3 guests").
- Undo per commit: `git revert <hash>`.

## 1. Selesai di sesi ini (jangan diulang)
- Angka rating/ulasan diketik di prosa dibuang dari meta, kartu pasar dan why-jvto; angka per kru dibuang; harga From 4.05M menjadi 2.85M; "16 itineraries" menjadi 17; Penanjakan 2,770 m. Penjaga: `no-hand-typed-live-numbers.test.mjs`.
- `build-tourist-trip`: `url` atraksi hanya bila halaman destinasi ada (322 dari 348 sebelumnya 404); `touristType` tidak lagi dikarang.
- Entry-point guard Windows (`fileURLToPath`) di 4 skrip; penjaga `main-module-guard.test.mjs`.
- `schema-types-index`: kalimat "omissions still stand" yang bertentangan dibuang.
- Hapus `scripts/backfill-crew-codes.mjs`, 5 `destination-knowledge/<slug>.json`, 13 `.md` kembar arsip, 20 catatan "originals retained" yang palsu.
- CI: `sync-google-reviews.yml` kini menjalankan `render:llms` dan men-stage `public/llms.txt`; `deploy-vps.yml` mengizinkan dan meng-rsync `public/llms.txt` di mode cepat. YAML valid; BELUM terbukti berjalan di CI. Setelah push berikutnya yang mengubah review data, cek run `Sync Google Reviews` dan bahwa `/llms.txt` live memuat angka agregat yang sama dengan `review-platforms.json`.
- Rentang MPV "2–3 guests" menjadi "1–3 guests" di 6 tempat (keputusan `vehicle-capacity-ladder` + tier harga mulai 1 pax). Penjaga: `policy-literals-in-sync.test.mjs`.
- Penjaga baru lain di `policy-literals-in-sync`: Content-Signal sama di goals.json, renderer llms, dan server; `llms.txt` tanpa `{TOKEN}`; tiap `SOURCE_DIRS` ada di deploy cepat.
- Render sebelum/sesudah: hanya field yang dimaksud berubah. 17 file `tours__*.schema-output.json` (drift lama terhadap commit) sengaja TIDAK di-commit.

## 2. Tertunda dan alasannya (satu perintah awal tiap item)
1. **Token `JVTO_WEB_READ_TOKEN`** (aksi owner). `verify-evidence-hashes.yml` gagal 3 Senin berturut-turut; tanggal verifikasi `/verify-jvto` basi. Setelah secret dibuat: `gh workflow run verify-evidence-hashes.yml`.
2. **llm-wiki upstream** (repo lain) masih "Trustpilot 4.8/5 from 51 reviews", "123 reviews" dan hedge Ijen "when conditions require it"; sync malam menyalinnya ke `trust-claims.json` (publik). Mulai: `gh repo clone sambuko82/llm-wiki` lalu `grep -rnE '51 reviews|123 reviews|when conditions require' output wiki`.
3. **Status gunung api diketik di 16 kontrak produk** (3 salinan tiap kontrak, "As of 2026-05-16 ... Level II"). Hari ini sama dengan feed (Level II), jadi belum salah. Perlu keputusan di jvto-web: PDP `faqs[]` memakai token dari `public/ops/volcanic-status.json` atau tidak. Mulai: `grep -rn "applyLiveNumbers" D:/jvto-web/src/app/(website)/tours`.
4. **Pointer menyesatkan di jvto-web**: `src/data/package-readiness/_manifest.json:33` menunjuk folder arsip yang tidak ada di sini.
5. **Refaktor hardcode berisiko rendah, byte-identik** (belum dikerjakan, nilai kecil): origin situs 12 salinan, ID pendiri `/#agung-sambuko`, "TDUP formalized 2023-02-11" dan kalimat SPRIN di `render-llms-txt.mjs`. Dasar: `organization.websiteUrl`, `people.leadership[0].id`, `credentials.json`.
6. **Dirujuk tapi tidak diubah**: `source_trace.source_files` pada sumber masih menyebut 47 jalur yang sudah dihapus (provenansi riwayat, sengaja dibiarkan). `guest-meeting-protocol.json`, `timezone-rules.json`, `destinations-master.json`, `destination-activity-profiles.json`, `google-review-evidence.json`: data unik tanpa kembaran dan tanpa pembaca; dipertahankan, bukan duplikasi.
7. Parkir lama: judul "Version 2026-01-17 (v5)" di `heroStats` hub kebijakan belum diperiksa sumbernya.

## 3. Jebakan alat sesi ini
Backslash di dalam heredoc/Edit lewat alat ini sering hilang (`\n`, `\s`, `\d`, `\\`). Tulis regex sebagai literal dan JANGAN memakai `\` dalam template string; pakai `String.fromCharCode(10)` atau `chr(92)` di Python. Jalankan tes yang baru ditulis, jangan percaya tampilan filenya.
