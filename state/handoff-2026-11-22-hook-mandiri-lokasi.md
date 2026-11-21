# Handoff 2026-11-22: hook dua repo jalan dari folder mana pun

Hasil: sesi yang dimulai di `D:/jvto-ekosistem` dan di `D:/jvto-web` sama-sama memblokir force push ke `main`/`live` dan edit keluaran render, tanpa peringatan hook. Folder awal sesi bebas. Di-commit lokal atas izin pemilik 2026-11-22 (web `30124bc6` di `feat/nav-followups`, ekosistem di `main`); BELUM di-push.

Mengoreksi `state/handoff-2026-11-21-setup-dua-repo.md`: klaim "teruji" di sana hanya simulasi (lihat banner KOREKSI di berkas itu).

## Akar masalah [terukur]

1. `~/.claude/hooks/jvto-hook-path-check.js` (user scope, SessionStart + UserPromptSubmit) memicu peringatan "PROJECT HOOKS NOT RESOLVING ... CLAUDE_PROJECT_DIR" dan menyuruh memulai ulang dari `D:\jvto-web`. Pemicunya: cwd berada di jvto-web, sedangkan `CLAUDE_PROJECT_DIR` = ekosistem. Ia membandingkan folder, bukan memeriksa apakah skrip hook ada. Kontrol: versi lama memunculkan peringatan untuk proyek=ekosistem, cwd=web; versi baru diam.
2. `guardrails.mjs`, `typecheck.mjs`, `eslint-routes.mjs` mengambil root repo dari `CLAUDE_PROJECT_DIR || cwd`. Perbaikan 11-21 menambal hal ini dengan awalan `CLAUDE_PROJECT_DIR=D:/jvto-web node …`, yang hanya berlaku di bash. Bug nyata yang tertangkap tes baru: dengan HEAD, edit `.github/workflows/ci.yml` web dari sesi folder lain TIDAK diblokir.
3. `scripts/session-hygiene.mjs --brief` (SessionStart web) keluar dengan exit 1 bila ada WARN. Claude Code membuang stdout hook yang exit 1, jadi briefing awal sesi web hilang.

## Perubahan

| Berkas | Perubahan | Git |
|---|---|---|
| `jvto-web/.claude/hooks/{guardrails,typecheck,eslint-routes}.mjs` | root = dua tingkat di atas file skrip (`import.meta.url`) | terlacak |
| `jvto-web/.claude/settings.json` | perintah `node "D:/jvto-web/…"` tanpa awalan env | terlacak |
| `jvto-web/scripts/session-hygiene.mjs` | `--brief` selalu exit 0 (mode CLI tetap 0/1/2) | terlacak |
| `jvto-web/scripts/hook-location-independence.test.mjs` (baru) + `package.json` `test:guardrails` | penjaga regresi; CI menjalankan `test:guardrails` | terlacak |
| `jvto-web/CLAUDE.md`, ekosistem `CLAUDE.md`, `state/two-repo-session-card.md`, `state/two-repo-map.md`, `state/blueprint-konteks-dasar-dua-repo.md`, `state/explored.md` | ganti "dipaku"/"mulai selalu dari" dengan "folder bebas" + alasan | terlacak |
| `jvto-ekosistem/.claude/settings.json` | semua hook web ikut terdaftar (+ tour-audit-reminder, status-evidence-check, cadence), tanpa awalan env | `.git/info/exclude` |
| `~/.claude/hooks/jvto-hook-path-check.js` | ditulis ulang: periksa tiap perintah hook di settings user + proyek; lapor hanya bila skrip tidak ada, memakai `$CLAUDE_PROJECT_DIR`, atau berawalan env. Tanpa saran pindah folder. Cadangan lama: scratchpad sesi `jvto-hook-path-check.js.bak` | luar repo |
| `~/.claude/skills/jvto-dua-repo/SKILL.md` | templat "folder induk: D:/jvto-ekosistem" -> "folder: bebas" | luar repo |

## Bukti [terukur]

- Sesi hidup ini (dimulai di ekosistem): `git push --force --dry-run origin main` (Bash) dan `git -C D:\jvto-web push --force --dry-run origin live` (PowerShell) DIBLOKIR guardrails; Edit `5-experience-engine/public-website/pages/blog.website-output.json` DIBLOKIR guard-ekosistem.
- Sesi hidup `claude -p` yang dimulai di `D:\jvto-web` (`INIT cwd= D:\jvto-web`): dua force push dry-run (live, ekosistem main) DIBLOKIR, Edit keluaran render DIBLOKIR; 4 hook SessionStart exit 0 (termasuk session-hygiene); 0 kemunculan "NOT RESOLVING"/"HOOK COMMANDS THAT MAY NOT RUN". `git status` 5-experience-engine bersih sesudahnya.
- Matriks simulasi: proyek {eko, web} × cwd {eko, web} lewat bash = 28/28 lulus (blokir, izinkan, path-check diam, semua hook SessionStart/UserPromptSubmit/PostToolUse exit 0).
- `hook-location-independence.test.mjs`: HEAD 2 gagal (edit workflow lolos; settings berawalan env), working tree 4/4 lulus. `npm run test:guardrails` 21/21, `test:session-hygiene` lulus.

## Tidak terbukti / batas

- Lewat `powershell -Command`, exit 2 dari node menjadi exit 1, sehingga penjaga tidak memblokir. Runtime Claude Code di mesin ini menjalankan hook lewat bash (exit 2 dihormati di kedua sesi hidup), jadi ini tidak berdampak sekarang. Bila suatu hari hook dipindah ke shell PowerShell, penjaga akan mati diam-diam. Cek global yang baru tidak mendeteksi kasus ini.
- Di sesi web, keluaran `UserPromptSubmit` (prompt-reminder) tidak terlihat di stream `claude -p`. Perintahnya sendiri exit 0.
- Sesi ekosistem tidak menjalankan `session-hygiene` (web). `two-repo-status.mjs` menutup fungsi yang sama.

## Commit (sudah dilakukan; push tetap gerbang pemilik)

- Web (cabang `feat/nav-followups`, bukan `live`): `git add .claude/hooks/guardrails.mjs .claude/hooks/typecheck.mjs .claude/hooks/eslint-routes.mjs .claude/settings.json scripts/session-hygiene.mjs scripts/hook-location-independence.test.mjs package.json CLAUDE.md`. JANGAN `.claude/launch.json` (milik sesi lain).
- Ekosistem (`main`, push = deploy penuh): `git add CLAUDE.md state/two-repo-session-card.md state/two-repo-map.md state/blueprint-konteks-dasar-dua-repo.md state/handoff-2026-11-21-setup-dua-repo.md state/handoff-2026-11-22-hook-mandiri-lokasi.md`. `state/explored.md` juga punya baris milik sesi lain yang belum di-commit: stage hanya bila pemilik setuju keduanya ikut.
