# Kartu mulai sesi: kerja dua repo (jvto-ekosistem + jvto-web)

Dibuat 2026-11-21. Dibaca di awal setiap sesi yang menyentuh kedua repo. Tujuan: langkah awal tetap tidak ditanyakan ulang ke pemilik.

## 1. Folder induk: boleh yang mana saja

Sejak 2026-11-21 kedua repo saling terhubung secara permanen, jadi sesi dari salah satu folder bisa mengedit dan menguji yang lain tanpa pindah:

- `D:/jvto-ekosistem/.claude/settings.json` (lokal, tidak masuk git): direktori tambahan `D:/jvto-web`, semua hook web (guardrails, typecheck, eslint, tour-audit-reminder, status-evidence-check, cadence) dan `guard-ekosistem.mjs`.
- `D:/jvto-web/.claude/settings.local.json` (gitignored): direktori tambahan `D:/jvto-ekosistem`, penjaga `guard-ekosistem.mjs`.
- `D:/jvto-web/.claude/settings.json` (di git): hook web, perintah `node "D:/jvto-web/…"` tanpa awalan env.

Kenapa folder tidak penting (sejak 2026-11-22): setiap perintah hook berupa path absolut, dan `guardrails`, `typecheck`, `eslint-routes` menentukan root repo dari lokasi file skripnya sendiri, bukan dari `CLAUDE_PROJECT_DIR` atau cwd. Uji hidup dari sesi yang dimulai di kedua folder: `state/handoff-2026-11-22-hook-mandiri-lokasi.md`. Mulai dari folder mana pun; pilihan folder tidak mengubah penjaga mana yang aktif.

Penjaga ekosistem (`.claude/hooks/guard-ekosistem.mjs`) memblokir Edit/Write pada `*.website-output.json`, `*.schema-output.json`, `5-experience-engine/manifests/`, `5-experience-engine/knowledge-feed/`, `public/llms.txt`, dan `.github/workflows/`. Pipeline render tidak terblokir (ditulis lewat node, bukan Edit/Write).

## 2. Lima langkah awal (tanpa bertanya)

1. Baca `state/handoff-*.md` terbaru di ekosistem.
2. Di kedua repo: `git fetch --all`, lalu `git status -sb`. Catat cabang dan ahead/behind. Jangan stage atau revert berkas yang bukan milik sesi ini.
3. Di kedua repo: `gh run list --limit 3`. Tidak boleh ada run `in_progress` sebelum push apa pun.
4. Cari lintas repo lewat Graphify (repo gabungan `jvto-ekosistem + jvto-web`, id `839f578c-3e81-4e91-abaf-f7ca4e60e83d`), bukan grep. Pertanyaan "apakah simbol ini dipakai": dua putaran independen (Graphify + `git grep` terbatas per folder). Hasil grep yang terpotong bukan bukti "tidak ada".
5. Nyatakan tujuan, repo yang diubah, dan batas gerbang sebelum mengubah apa pun.

## 3. Urutan kerja satu tujuan

Ekosistem dulu (sumber tunggal), lalu web. Render hanya lewat `npm run render:web-content`, lalu `npm run render:llms`. Jangan menyunting `*.website-output.json` atau `*.schema-output.json` dengan tangan.

## 4. Gerbang yang menghentikan sesi

Push atau merge ke `main` (ekosistem) atau `live` (web), kredensial, dependency baru atau dibuang, perubahan izin, penghapusan data, perubahan workflow deploy. Selain itu: ambil opsi teraman dalam scope, catat, lanjut.

## 5. Push: satu persetujuan, satu rangkaian

Dua repo berbagi satu VPS. Deploy satu per satu, tidak berdekatan.
Setelah pemilik menyatakan "tayangkan sekarang": `git fetch`, cek `gh run list` kedua repo, push repo pertama, tunggu deploy hijau, `curl -sI` produksi, verifikasi halaman yang berubah, baru repo kedua. Tidak ditanyakan per langkah.

## 5b. Temuan tidak boleh hanya dicatat

Setiap temuan mendapat satu jalur pada giliran yang sama: A perbaiki sekarang, B tulis `state/fix-ready/<id>.md` siap jalan, C satu pertanyaan ke pemilik dengan rekomendasi. Aturan lengkap dan templat: `state/fix-ready/README.md`. Hook awal sesi (`.claude/bin/two-repo-status.mjs`) menampilkan berkas ber-`Status: SIAP`; kerjakan itu lebih dulu. Contoh nyata: `state/fix-ready/stale-branches-cleanup.md`.

## 6. Penutup sesi

Tulis `state/handoff-YYYY-MM-DD-*.md`, perbarui `state/goals.json` bila ada keputusan, dan sebut satu keputusan yang dibutuhkan dari pemilik.
