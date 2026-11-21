# Handoff 2026-11-21: penyetelan kerja dua repo (Claude Code)

Bukan daftar kerja konten. Daftar kerja konten tetap `state/handoff-2026-11-21-open-items.md`. File ini hanya mencatat penyetelan alat supaya sesi berikutnya tidak menemukannya ulang.

Label: **[terukur]** = dijalankan dan dilihat hari ini; **[dugaan]** = belum dijalankan.

> **KOREKSI 2026-11-22.** Label "[terukur]"/"diuji" pada baris hook di bawah terlalu kuat. Yang dijalankan 2026-11-21 hanya simulasi: skrip hook dipanggil tangan lewat bash dengan payload buatan, bukan sesi Claude Code sungguhan. Tiga hal tidak tertangkap:
> 1. Cek global `~/.claude/hooks/jvto-hook-path-check.js` tetap memunculkan "PROJECT HOOKS NOT RESOLVING ... CLAUDE_PROJECT_DIR" dan menyuruh memulai ulang dari `D:\jvto-web`. Ia membandingkan folder, bukan memeriksa apakah skrip hook ada.
> 2. Perbaikannya bergantung pada awalan `CLAUDE_PROJECT_DIR=D:/jvto-web node …`. Sintaks itu khusus bash; skripnya sendiri masih membaca `CLAUDE_PROJECT_DIR`/cwd.
> 3. `session-hygiene.mjs --brief` keluar dengan exit 1 bila ada WARN. Exit 1 membuat Claude Code membuang briefing awal sesi web.
>
> Ketiganya sudah diperbaiki dan diuji hidup dari sesi yang dimulai di KEDUA folder: `state/handoff-2026-11-22-hook-mandiri-lokasi.md`. Folder awal sesi kini bebas.

## Yang sudah dilakukan (semua lokal, BELUM di-commit)

| Hal | Hasil |
|---|---|
| Akar macet dua repo | Hook penjaga hanya ada di `jvto-web/.claude/settings.json` dan memakai `$CLAUDE_PROJECT_DIR`. Sesi yang dimulai dari ekosistem menunjuk variabel itu ke ekosistem, yang tidak punya hook, jadi semua hook gagal "Cannot find module" (exit 1, tidak memblokir) dan penjaga mati tanpa tanda [terukur] |
| Perbaikan hook | 8 baris di `jvto-web/.claude/settings.json` kini `CLAUDE_PROJECT_DIR=D:/jvto-web node "D:/jvto-web/…"`. Enam hook dipanggil tangan lewat bash dengan lingkungan ekosistem: exit 0; `guardrails` exit 2 untuk `git push --force origin live`; jalur lama exit 1 sebagai kontrol [simulasi, bukan sesi hidup]. `SessionStart` (`session-hygiene.mjs`) tidak diuji. Digantikan 2026-11-22: perintah tanpa awalan env, skrip menentukan root dari lokasinya sendiri [terukur hidup] |
| Duplikat instruksi | Blok "Pedoman menulis kode" (Role think) identik 61 baris di `~/.claude/CLAUDE.md`, ekosistem, web [terukur, `diff`]. Salinan repo dihapus, diganti satu paragraf penunjuk. Ekosistem 16.833 -> 14.560 karakter, web 34.212 -> 31.873 |
| Kartu mulai sesi | `state/two-repo-session-card.md` (baru). Satu bagian penunjuk ditambahkan ke kedua `CLAUDE.md` |

`D:\CLAUDE.md` sengaja TIDAK dibuat: drive `D:\` berisi proyek lain, aturan JVTO akan ikut termuat di sana.

## Keadaan repo saat ditulis [terukur 2026-11-21]

- `jvto-ekosistem`: `main` = `origin/main`, 0 ahead/0 behind. Berubah: `CLAUDE.md` (sesi ini). Tak terlacak: `.tmp.driveupload/`, `state/redesign-validation/` (bukan milik sesi ini).
- `jvto-web`: cabang `feat/nav-followups`, 1 commit di depan `origin/live`. Berubah: `.claude/settings.json` dan `CLAUDE.md` (sesi ini), `.claude/launch.json` (+9 baris, BUKAN milik sesi ini, jangan di-stage). Tak terlacak: `state/handoff-2026-11-16-detox-cleanup.md`, `.tmp.driveupload/`.
- Run terbaru kedua repo: success, tidak ada yang `in_progress`.

## Cara memulai sesi berikutnya

1. Buka sesi baru, lokal (bukan cloud), dari folder mana pun (sejak 2026-11-22 folder tidak mengubah penjaga yang aktif).
2. Jalankan lima langkah awal di kartu itu.
3. Beri tujuan satu paragraf: tujuan, repo, "kerjakan sampai selesai dan terverifikasi", gerbang, laporan di akhir.

## Cara commit perubahan penyetelan ini (menunggu persetujuan pemilik)

- Ekosistem: `git add CLAUDE.md state/two-repo-session-card.md state/handoff-2026-11-21-setup-dua-repo.md`, cek `--numstat`. Commit ke `main` memicu deploy penuh; gabungkan dengan pekerjaan konten berikutnya, jangan push sendirian.
- Web: `git add .claude/settings.json CLAUDE.md` (path eksplisit, JANGAN `.claude/launch.json`). Push ke `live` memicu deploy; gabungkan dengan pekerjaan kode.
- Cadangan berkas lama ada di scratchpad sesi ini; jika hilang, `git show HEAD:CLAUDE.md` pada tiap repo.

## Dikerjakan menyusul di sesi yang sama

| Hal | Hasil |
|---|---|
| Akses lintas repo permanen | `D:/jvto-ekosistem/.claude/settings.json` (lokal) memuat `additionalDirectories: D:/jvto-web`; `D:/jvto-web/.claude/settings.local.json` memuat `D:/jvto-ekosistem` [terukur: JSON valid, tidak terlacak git] |
| Penjaga ekosistem | `D:/jvto-ekosistem/.claude/hooks/guard-ekosistem.mjs`, terdaftar di kedua repo. Uji: output render, `public/llms.txt`, workflow = exit 2; `*.source.json`, `state/`, file web, tool Bash = exit 0 [terukur] |
| Hook web dari sesi ekosistem | `guardrails` exit 2 untuk `git push --force origin main`; `typecheck` dan `eslint-routes` exit 0 untuk file web [simulasi; uji hidup 2026-11-22] |

Tidak ada keputusan tertunda dari pemilik untuk penyetelan ini. `.claude/` ekosistem ada di `.git/info/exclude`, jadi tidak ikut commit atau deploy.

## Tambahan akhir sesi (sistem kerja khusus dua repo)

| Hal | Hasil |
|---|---|
| Memori disatukan | 3 folder memori (`D--jvto-ekosistem` 24, `D--jvto-web` 46, `f--jvto-web` 17 berkas) digabung ke `D--jvto-ekosistem/memory` (85 berkas, 78 baris indeks, 0 tautan indeks menunjuk berkas hilang) [terukur]. `D--jvto-web/memory` dan `f--jvto-web/memory` kini junction ke sana; salinan asli `memory.pre-merge-2026-11-21` tetap ada. Tidak ada nama berkas yang bentrok |
| Skill | `~/.claude/skills/jvto-dua-repo/SKILL.md`: triage niat, Kartu Pilihan (satu sesi / dua paralel / berurutan / subagen), temuan jalur A/B/C, blok SESI BERIKUTNYA |
| Hook | `UserPromptSubmit` memanggil `.claude/bin/prompt-reminder.mjs` (pengingat tiap prompt); terdaftar di ekosistem `settings.json` dan web `settings.local.json`. Aktif mulai sesi berikutnya [terukur hidup 2026-11-22 di sesi ekosistem; dari folder web perintahnya exit 0, tetapi tidak terlihat di stream `claude -p` headless] |
| Peta dan buku eksplorasi | `state/two-repo-map.md`, `state/explored.md` (baris lama berkepastian H: wajib dibaca penuh oleh sesi pertama yang menyentuh topiknya) |
| Penunjuk | Kedua `CLAUDE.md` menunjuk skill, peta, dan buku eksplorasi |
| Cabang | 16 cabang lokal ter-merge dihapus atas "ya" pemilik; fix-ready SELESAI |

Belum di-commit: `CLAUDE.md` kedua repo, `state/` baru (fix-ready, handoff, kartu, peta, explored), `.claude/settings.json` web. `.claude/` ekosistem dan `settings.local.json` web tidak masuk git.
