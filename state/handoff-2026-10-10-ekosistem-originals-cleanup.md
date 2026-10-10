# Handoff untuk sesi jvto-ekosistem: hapus file asli sisa migrasi (R3) dengan satu penjaga

Dibuat 2026-10-10. Jalankan di `D:\jvto-ekosistem` (Git Bash). Pasangan: `state/handoff-2026-10-10-jvto-web-dedupe-hardcode.md` (sesi web, tidak saling menunggu).
Label: [terukur] dijalankan dan dilihat 2026-10-10; [terbaca] dibaca dari kode; [BELUM DIVERIFIKASI] jangan dijadikan dasar tindakan.

## 0. Keadaan saat dokumen ditulis
- Tidak ada yang di-commit atau di-push dari analisis ini. File baru yang belum dilacak: dua handoff ini dan `state/prototype-audit-provenance.mjs` (milik sesi web). Commit hanya dengan `git add` path eksplisit dan `--numstat`.
- HEAD ekosistem saat sandbox dibuat: `9cb1539f`. Cek ulang `git fetch --all && git status -sb`.

## 1. Tujuan dan kontrak
Setiap `*.source.json` menulis di `source_trace.source_files` file asal migrasinya dan catatan "Original files are retained during transition". Peralihan sudah selesai: sumber diedit berkali-kali sesudahnya, render hanya membaca `*.source.json` (`listSourceFiles` memfilter `.source.json`), koleksi Tina hanya `match: include "*.source"`. Yang tersisa dari file asal adalah teks LAMA. Akibat nyata: kalimat "Lifetime Travel Credit", judul "12 Private Packages", dan deskripsi meta panjang pernah hidup di salinan, sehingga tiap edit harus dua kali.

## 2. Bukti (empat metode berbeda, semua [terukur])
Sensus lewat `source_trace`: 52 sumber, **47 file asli masih ada di repo**. Satu **harus tetap**: `credentials-and-public-evidence/police-authority.json` (dibaca `scripts/lib/build-police-authority.mjs:5`). Sisanya **46** kandidat hapus: `faqs/` 21, `narrative-claims/why-jvto-pages/` 6, `health-and-safety-rules/` 6, `verify-jvto-pages/` 5, `policies/` 4, `stable-operational-guidance/travel-guide-pages/` 3, `destination-knowledge/index.json` 1. Semuanya terlacak git dan bersih (0 perubahan belum di-commit).

1. **Rujukan statis** (kedua repo, semua jalur kode): tidak ada pembaca hidup selain skrip migrasi sekali-jalan dan tes saya `policy-version-claims`; sisanya tabrakan nama umum (`index.json`, `reviews.json`, `destinations.json` milik llm-wiki). Tidak ada pembangun path dinamis ke folder asal.
2. **Sensus jalur yang bisa dibaca web**: 24 string path ekosistem di kode web, tidak satu pun di folder asal. Allowlist `/api/file` (`server.mjs`, 8 pola) cocok dengan daftar itu.
3. **Liputan isi**: 43 dari 46 file 100% isinya ada di tempat lain; total 91% (775 dari 853 unit ≥40 karakter). Dari 86 unit yang hanya ada di file asli, 84 berisi angka/pengenal yang semuanya ada di tempat lain (versi lama atau ditulis ulang). Hanya **2** membawa pengenal yang tidak ada di mana pun: `VONA` (kalimat "gunakan MAGMA/PVMBG … dan VONA untuk notifikasi penerbangan" di `travel-guide-pages/index.md`) dan `2,769` (komentar lama di `destination-knowledge/index.json`, tinggi Ijen yang bertentangan dengan 2.386 m yang berlaku).
4. **Eksperimen sandbox** (`git archive HEAD` dua salinan, B tanpa 46 file): render, `render:llms`, `validate:schema`, `test:review-schema`, `test:llm-wiki-sync`, `test:booking-sync`, `test:live-audit` semuanya lolos; **0 berkas keluaran berbeda isi** (374 hanya beda cap waktu); `llms.txt` identik; audit `audit:ecosystem-visible-content` milik web identik di A dan B. **Satu-satunya kegagalan: `test:schema`, karena tes saya `policy-version-claims.test.mjs` membaca `privacy.md` dan `inclusions-exclusions.md` sebagai bukti stempel versi.** Stempel `**Version:** 2026-01-17 (v5)` ternyata juga ada di `content.payload.body_md` milik `privacy.source.json` dan `inclusions-exclusions.source.json`.

Belum dijalankan: `npm run cms:audit` (butuh `node_modules`; Tina tidak memuat file asal [terbaca]). Jalankan sebelum dan sesudah bila `node_modules` ada.

## 3. Bahaya yang ikut hilang
`npm run migrate:web-content:sources` (`scripts/migrate-web-content-to-source.mjs`) menulis ulang `*.source.json` tanpa pengaman (`writeFile` sekitar baris 228) dari file asli lama. Menjalankannya hari ini menimpa sumber yang sudah diedit dengan teks lama. Skrip itu dan entri `package.json`-nya dihapus bersama file asli.

## 4. Rencana (satu commit konten, satu kepala)

Prasyarat: owner menyetujui penghapusan 46 file (aturan: hapus massal butuh izin eksplisit). Undo: `git revert <commit>` mengembalikan semuanya.

1. Preflight: `git fetch --all`, `gh run list` di ekosistem dan jvto-web (tidak ada `in_progress`), `git status` bersih.
2. **Perbaiki tes saya dulu** (tetap hijau sebelum file dihapus): di `scripts/test/policy-version-claims.test.mjs` ganti
   `const md = path.join(dir, \`${name}.md\`); const stamped = existsSync(md) && STAMP.test(readFileSync(md, "utf8"));`
   dengan `const stamped = STAMP.test(source(name)?.content?.payload?.body_md ?? "");`, perbarui komentar di atasnya (bukti = `body_md` sumber, bukan `.md`), dan buang impor yang tak terpakai. Jalankan `node scripts/test/policy-version-claims.test.mjs` (harus hijau). [BELUM DIVERIFIKASI di sandbox: perubahan ini belum dijalankan; jalankan sebelum menghapus.]
3. **Tulis penjaga** `scripts/test/no-retained-originals.test.mjs` dan tambahkan ke rantai `test:schema` di `package.json` secara manual. Logika (jalankan MERAH dulu: harus gagal dan mendaftar 46 file; HIJAU setelah penghapusan):
   - telusuri semua `*.source.json` di `1-knowledge-and-evidence-core`;
   - untuk tiap `source_trace.source_files`, buang entri yang bukan jalur repo bernomor (`^[1-5]-[a-z-]+/`; jalur `jvto-web:`, absolut macOS, atau URL adalah riwayat);
   - gagal bila file itu ada, bukan `*.source.json`, dan tidak ada di `KEEP`;
   - `KEEP` = `police-authority.json` dengan pembaca `scripts/lib/build-police-authority.mjs` dan pemeriksaan bahwa pembaca itu masih menyebut nama file (supaya KEEP tidak membusuk).
   [BELUM DIVERIFIKASI: kode ini belum dijalankan di sandbox A (harus merah) dan B (harus hijau); uji dulu.]
4. Ukur sebelum: `npm run render:web-content && npm run render:llms`, salin `5-experience-engine` dan `public/llms.txt` ke folder sementara.
5. Hapus **per file**, dari daftar yang dihasilkan tes merah (langkah 3), bukan per folder. Folder asal masih memuat file hidup lain yang TIDAK boleh disentuh: `health-and-safety-rules/{blue-fire-and-sunrise.md, booking-safety.md, ijen-screening-sop.json, source-docs/}`, `stable-operational-guidance/{guest-meeting-protocol.json, timezone-rules.json}` dan belasan `.md` lain di `travel-guide-pages/`, `narrative-claims/narrative-claims.json`, seluruh `*.source.json`. Gunakan `git rm` dengan path eksplisit.
6. Hapus `scripts/migrate-web-content-to-source.mjs` dan entri `migrate:web-content:sources` di `package.json`. Catatan `docs/` yang menyebutnya adalah riwayat; biarkan.
7. Perbarui `CLAUDE.md` (bagian "Content pipeline"): baris "Hand-authored and rendered by nothing: … `faqs/*.json`" tidak lagi benar bila `faqs/` kosong; sesuaikan hanya yang terbukti.
8. Ukur sesudah: render ulang dengan urutan wajib, lalu `diff -r` terhadap salinan sebelum dengan mengabaikan `generated_at`/`Compiled`. Harus **0 perbedaan isi**. `npm run test:schema`, `test:review-schema`, `validate:schema` hijau. Kembalikan output render yang hanya beda cap waktu (daftar eksplisit).
9. Satu commit dengan `git add` path eksplisit: file yang dihapus, tes, `package.json`, `CLAUDE.md`. Pesan: `chore(content): remove the 46 migration originals; add a guard so none comes back`. Tambahkan entri keputusan di `state/goals.json` (`migration-originals-removed`) dengan alasan dan cara undo. Push hanya atas persetujuan owner. Deploy akan **penuh** (path tidak ada di allowlist deploy cepat).
10. Setelah deploy: `curl -sI https://ekosistem.javavolcano-touroperator.com/health`; `/`, `/policy`, `/travel-guide`, `/verify-jvto`, `/why-jvto` 200; `llms.txt` live sama dengan hasil render; satu `/api/file` publik (mis. `organization.json`) masih 200.

## 5. Keputusan untuk owner (satu kali, jangan diulang)
- **D1:** kalimat VONA (informasi penerbangan/gunung api) ikut hilang bersama `travel-guide-pages/index.md`. Default: tidak dipindahkan (tidak tayang di live sekarang, bisa dipulihkan dari git). Ubah bila owner ingin dimuat di halaman travel guide.

## 6. Fase 2 (terpisah, hanya setelah Fase 1 hijau, butuh keputusan owner)
Dua kepala yang sama bentuknya tapi di dalam satu file: [terukur] 49 dari 52 sumber menyimpan string ≥80 karakter lebih dari sekali (99 salinan berlebih). Pasangan terbanyak: `meta.description = seo.description = payload.frontmatter/meta.description` (45 dari 63 pasangan) dan `summary = summary` (17). Ini sumber aturan "edit kedua salinan" di `CLAUDE.md`. Pendekatan yang memotong kepala: render menurunkan salinan lain dari `meta.description`, satu skrip mengubah ke-52 file, dan buktinya sama dengan R3: keluaran render identik. Hambatan yang harus diputuskan: skema Tina saat ini mendeklarasikan field-field itu sebagai bisa diedit. Jangan dikerjakan sebelum Fase 1 selesai.

## 7. Parkir (satu baris, tidak diselidiki)
- `stable-operational-guidance/travel-guide-pages/cancellation-travel-credit.md` bernama memuat istilah pensiun "travel credit"; tidak ada di `source_trace` mana pun, pembacanya belum dicek.
- `index.source.json` kebijakan menampilkan `heroStats` "Version 2026-01-17 (v5)" untuk hub; `index.md` tidak memuat stempel itu. Klaim hub sudah dipersempit di teks `answerFirst`, tapi tile ini belum diperiksa sumbernya.
- Sandbox dan skrip uji ada di scratchpad sesi (`...\scratchpad\sandbox.sh`, `passA-refs.mjs`, `passB1-coverage.mjs`, `passB1b-facts.mjs`, `census-originals.mjs`); sifatnya sementara. Metodenya sudah tertulis di bagian 2 supaya bisa diulang.
