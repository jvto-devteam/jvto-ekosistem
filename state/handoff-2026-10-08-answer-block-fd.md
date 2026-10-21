> ARSIP per 2026-10-21: sejarah saja. Item terbuka dari berkas ini harus ada di STATUS.yaml (web) atau state/goals.json (ekosistem); daftar kerja aktif: web state/handoff-2026-10-21-typed-text-all-families.md.

# Handoff sesi ekosistem, 2026-10-08 (blok jawaban / Fact Density + doctor)

Sesi berikutnya baca `handoff-2026-10-08-ekosistem.md` juga; file ini hanya menambah. Aturan kerja: `CLAUDE.md` "Working rules". Perintah dari `D:\jvto-ekosistem` (Git Bash).
Label: [terukur] dijalankan dan dilihat 2026-10-08; [terbaca] dibaca dari kode/dokumen; [dugaan] BELUM DIVERIFIKASI.

## 1. Hasil

Pekerjaan blok jawaban selesai dan live; yang tersisa di tree ini tinggal menunggu persetujuan commit dan push.

- Live 324 URL: 73 punya `data-answer-block`, 251 tidak (250 halaman ulasan + `/`; jumlah ulasan bergeser tiap sync) [terukur, `validate-geo-ci` `factDensity()` pada sitemap].
- Tidak ada halaman berblok di bawah 1.0. Terendah tepat 1.00: `/markets/singapore`, `/markets/malaysia`, `/destinations`, `/blog/2026-06-11-kawah-ijen-guide`. Lalu 1.25: `/why-jvto`, `/verify-jvto/police-safety`, `/tours`. Destinasi detail 2.00 (sesi 2026-10-06 menghapus harga masuk), `/entity` 1.33, 17 PDP 1.33 sampai 2.00 [terukur].
- Pengecualian yang tercatat, jangan dikejar: homepage tanpa blok (`homepage-answer-block-restored`), halaman ulasan dan profil kru unscored (`review-pages-unscored-reported`, sudah diimplementasi jvto-web `9ff687c8`), ringkasan di `answer-block-fd-workstream-closed`.
- Seluruh pekerjaan jvto-web dari dokumen `docs/handoff-jvto-web-answer-block.md` sudah dikerjakan sesi web. Dokumen itu ditandai SELESAI.

## 2. Ditemukan dan diperbaiki di akhir sesi (BELUM di-commit)

| Temuan | Bukti | Perbaikan |
|---|---|---|
| Judul hub Surabaya "12 Private Packages" padahal 13 kontrak aktif | [terukur] dua jalur: 13 kontrak `active`, 13 halaman di sitemap, blok live "JVTO runs 13", tapi `<title>` live "12". Label `excluded` sudah dibersihkan `4d786f37` | `tours/from-surabaya.source.json` (2 baris) + output; tes penjaga `package-count-titles.test.mjs` (merah dulu, hijau sesudah) |
| Hub `/policy` menulis "All four are version 5, dated 2026-01-17" | [terukur] hanya `privacy.md` dan `inclusions-exclusions.md` memuat `Version: 2026-01-17 (v5)`; `index.md` tidak, booking tidak punya `.md` | `policies/index.source.json` (2 salinan) disempitkan ke dua dokumen itu; tes `policy-version-claims.test.mjs`; `llms.txt` ikut |

Dua tes baru sudah ditambahkan ke rantai `test:schema`. Setelah perubahan: `test:schema` exit 0, `validate:schema` 319 route 0 pelanggaran, klaim lama 0 sisa di sumber/output/llms [terukur]. Merah lebih dulu terbukti untuk keduanya.

Ditutup sesi lain selagi sesi ini jalan, jangan dibuka lagi: frasa bersyarat Ijen di hub (0 sisa), kapasitas kendaraan (`vehicle-capacity-ladder`), harga masuk di teks destinasi (`all-inclusive-no-entry-prices-in-copy`), status `tumpak-sewu-bromo-3d2n`.

## 3. Yang menunggu persetujuan owner: commit dan push

Working tree sekarang (cek ulang dengan `git status --short`):

```
M  1-knowledge-and-evidence-core/policies/index.source.json
M  1-knowledge-and-evidence-core/tours/from-surabaya.source.json
M  5-experience-engine/knowledge-feed/public-web-content.feed-output.json
M  5-experience-engine/public-website/pages/policy.website-output.json
M  5-experience-engine/public-website/pages/tours__from-surabaya.website-output.json
M  public/llms.txt                      # juga membawa 186 ulasan (sebelumnya 184; sync ulasan 2026-10-08 menambah dua)
M  package.json                         # 2 tes ditambahkan ke test:schema
M  state/goals.json
M  docs/handoff-jvto-web-answer-block.md
?? scripts/test/package-count-titles.test.mjs
?? scripts/test/policy-version-claims.test.mjs
?? state/handoff-2026-10-08-answer-block-fd.md
```

Terpisah (hasil `/doctor`, bukan konten): `M CLAUDE.md`, `?? scripts/CLAUDE.md`, `?? .github/CLAUDE.md`. Bagian "Sync scripts (Idiom A)" dan "Workflows" dipindah verbatim ke folder masing-masing, root turun 13.607 → 11.532 karakter.

Cara commit yang benar (working tree dibagi sesi lain; lihat memori `feedback-shared-worktree-explicit-add`):

```bash
git fetch --all && git status -sb
git add <path eksplisit dari daftar di atas>   # jangan -A
git diff --cached --numstat                      # periksa sebelum commit
```

Dua commit disarankan: konten + tes (tujuh berkas pertama, package.json, dua tes) dan state/docs/handoff. `CLAUDE.md` + dua berkas baru commit terpisah atau batalkan (`git checkout CLAUDE.md` + hapus dua berkas baru).

Sebelum push: `gh run list --workflow=deploy-vps.yml --limit 1` (ekosistem) dan di jvto-web (tidak ada `in_progress`). Push ini menjadi deploy penuh (`state/`, `docs/`, `package.json`, `public/llms.txt`, `CLAUDE.md` tidak ada di allowlist deploy cepat). Setelah deploy: `curl -sI https://ekosistem.javavolcano-touroperator.com/health`, lalu cek live:

```bash
curl -s https://javavolcano-touroperator.com/tours/from-surabaya | grep -o "<title>[^<]*</title>"   # harus 13 Private Packages
curl -s https://javavolcano-touroperator.com/llms.txt | grep -c "186 Google Maps reviews"            # harus 1
curl -s https://javavolcano-touroperator.com/llms.txt | grep -c "All four are version 5"             # harus 0
```

## 4. Perubahan di luar repo (hasil `/doctor`)

- `~/.claude/settings.json`: 20 kunci `enabledPlugins: false` (brand-voice, cowork-plugin-management, customer-support, design, engineering, marketing, productivity, sales, pdf-viewer varian `@inline` dan `@synced`; `data@inline`, `hypd-ai-ads@inline`) dan `skillOverrides` gepeto, pinokio = off. Undo: hapus kunci-kunci itu.
- Verifikasi di sesi baru: apakah daftar skill masih memuat `sales:` / `marketing:`. Kalau masih, kunci `@inline`/`@synced` tidak berlaku lewat settings (registry `installed_plugins.json` tidak memuat keduanya [terukur]) dan harus dimatikan lewat pengaturan plugin di app desktop [dugaan].
- Konektor tak terpakai di seluruh 83 transkrip (nol panggilan): Windows-MCP, computer-use, claude-in-chrome, mcp-registry, scheduled-tasks, visualize, docs, JVTO ops. `terminal` dipakai 1 kali, jangan dimatikan. Hanya merapikan, tidak menghemat token.
- Hook lambat di proyek jvto-web (peringatan, belum diubah): `.claude/hooks/eslint-routes.mjs` rata-rata 9,6 detik per Edit (maks 51 detik), `typecheck.mjs` 5,0 detik. Mulai dari `D:\jvto-web\.claude\settings.json`, matcher PostToolUse.

## 5. Yang tetap ke owner (tidak berubah)
- E5 `sip-document-personal-data`: syarat (a) "murni teknis" gagal; data pribadi pihak ketiga.
- `/entity` sudah berblok; tidak ada keputusan tersisa di sana.
- Klaim "versi 5, 2026-01-17" untuk `booking-payment-cancellation` tetap tidak diasertakan sampai ada dokumen bercap; kalau owner memilikinya, tambahkan `booking-payment-cancellation.md` bercap lalu perluas kalimat hub.

## 6. Pelajaran sesi ini (satu baris masing-masing)
- Daftar "yang belum selesai" saya sempat usang karena sesi lain menutup item paralel (kapasitas kendaraan, status paket, frasa Ijen, tugas jvto-web). Sebelum mendaftar item terbuka di sesi panjang atau saat tanggal berganti: baca ulang `state/goals.json` dan handoff terbaru, lalu ukur.
- Dua klaim saya meleset dan sudah dikoreksi: `/tours` terukur 1.25 (bukan 1.50) dan konektor `terminal` ternyata dipakai 1 kali.
