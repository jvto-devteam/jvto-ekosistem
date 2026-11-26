# Peta dua repo: jvto-ekosistem + jvto-web

Dibuat 2026-11-21 dari inventaris terukur (ls/grep terbatas). Tujuan: sesi baru tidak menelusuri ulang "apa ada di mana". Angka yang cepat berubah TIDAK ditulis di sini; yang ditulis adalah perintah pengukurnya. Ragu = ukur, jangan kutip.

## 1. Peran
| | jvto-ekosistem | jvto-web |
|---|---|---|
| Peran | Sumber tunggal data dan teks (JSON berversi), render keluaran situs dan schema, API baca | Situs Next.js; hanya merender, tidak mengarang teks (`web-renders-never-authors`) |
| Cabang deploy | `main` (push = deploy penuh + revalidasi semua rute) | `live` (push = deploy produksi) |
| Satu VPS | ya, deploy satu per satu, tidak berdekatan | ya |
| Database | tidak ada | PostgreSQL hanya untuk login pelanggan (Prisma); konten nol query |

## 2. Alur satu perubahan konten
`*.source.json` (ekosistem) -> `npm run render:web-content` -> `npm run render:llms` (selalu sesudahnya) -> commit -> push `main` -> deploy -> revalidate rute di jvto-web -> `scripts/verify-live-parity.mjs` memeriksa halaman live. Hasil render (`*.website-output.json`, `*.schema-output.json`, `manifests/`, `knowledge-feed/`, `public/llms.txt`) tidak boleh disunting tangan (penjaga `guard-ekosistem.mjs` memblokirnya).

## 3. Di mana sesuatu berada
| Kebutuhan | Tempat |
|---|---|
| Keputusan pemilik | `state/goals.json` -> `decisions[]` (sekitar 50); keputusan tahun pendirian: `trust-claims.json` → klaim `C8` ("Partners as Context") → `decisions[]` → `DEC-002` (`final_value.legal_incorporation_year: null`, dibaca `scripts/test/trust-claims-integrity.test.mjs:89-95`; `_comment` hanya mencatat riwayatnya), dan `organization-identity/organization.json` `foundingDate` 2015 (era merek). Dikoreksi 2026-11-26 (diukur): pernyataan 2026-11-21 "bukan klaim C8" salah. Prioritas SEO/AI: `state/PRIORITIES.md` (cermin `goals.json` `priorities[]`) |
| Item terbuka web | `D:/jvto-web/STATUS.yaml` (`npm run status:list`) |
| Aturan web yang menang bila bentrok | `D:/jvto-web/.claude/rules/GLOBAL-CONSTRAINTS.md` |
| Daftar kerja konten aktif | handoff terbaru bertopik konten (saat ditulis: `state/handoff-2026-11-21-open-items.md`) |
| Perbaikan siap jalan | `state/fix-ready/*.md` berstatus SIAP |
| Yang sudah pernah dieksplorasi | `state/explored.md` |
| Kartu mulai sesi | `state/two-repo-session-card.md` |
| Memori pemilik (satu untuk kedua repo) | `C:/Users/JAVA VOLCANO/.claude/projects/D--jvto-ekosistem/memory/` (folder `D--jvto-web` dan `f--jvto-web` menunjuk ke sini lewat junction, 2026-11-21; salinan asli `memory.pre-merge-2026-11-21`) |
| Pencarian lintas repo | Graphify repo gabungan `jvto-ekosistem + jvto-web` (id `839f578c-3e81-4e91-abaf-f7ca4e60e83d`), bukan grep |
| Audit lama | ekosistem `docs/` (arsitektur, audit Agustus-September, `website-audit/` per tanggal), web `docs/audit/` (VERIFIED_FACTS.md, decision-log.json, backlog 2026-09-06), web `docs/architecture/` |

## 4. Peta kode
- Ekosistem: `1-knowledge-and-evidence-core` (fakta publik, kredensial, sumber halaman CMS), `2-product-and-commercial-core` (kontrak produk, harga), `3-booking-and-journey-core` dan `4-operations-core` (ditulis sync), `5-experience-engine` (hanya keluaran), `archive/`, `schemas/`, `scripts/` (render, tes di `scripts/test/`), `server.mjs`, `public/`.
- Web: `src/app/(website)/` (rute; segmen statis menang atas `[slug]`), `src/lib/ecosystemContent/` (pembaca konten ekosistem), `src/lib/schemas/` (builder JSON-LD), `src/lib/routes/` (kontrak rute publik), `src/lib/seo`, `src/components/seo/PageJsonLdCombined.tsx`. `src/generated/prisma` hasil generate, abaikan.

## 5. Perintah pengukur (jalankan, jangan kutip angka lama)
| Mengukur | Perintah |
|---|---|
| Rute dan kontrak web | `cd D:/jvto-web && npm run validate routes` dan `npm run validate schema` |
| Fakta basi | `cd D:/jvto-web && npm run test:stale` |
| Satu fakta satu rumah (ekosistem) | `cd D:/jvto-ekosistem && npm run check:single-home` |
| Paritas halaman live | `node scripts/verify-live-parity.mjs` (ekosistem) dan `npm run verify:live -- --sitemap` (web) |
| Kebersihan sesi dua repo | `node D:/jvto-web/scripts/session-hygiene.mjs start --brief` |
| Item terbuka web | `cd D:/jvto-web && npm run status:list` |

## 6. Jebakan yang pernah terjadi (jangan ulangi)
- `grep` nama simbol menyatakan kode hidup sebagai mati. Pakai Graphify + pembacaan impor, dua putaran.
- Keputusan `homepage-answer-block` berantai: ditarik (`-reversed`) lalu dipulihkan (`-restored`). Yang berlaku sekarang: homepage tanpa blok answer-first.
- Backslash hilang di heredoc dan Edit: tulis path dengan garis miring biasa.
- Hook yang memakai `$CLAUDE_PROJECT_DIR` gagal diam-diam di sesi dua repo; sejak 2026-11-22 tiap skrip hook menemukan repo dari lokasi filenya sendiri dan perintahnya tanpa awalan env, jadi hidup dari folder mana pun (uji hidup dari kedua folder: `state/handoff-2026-11-22-hook-mandiri-lokasi.md`).
- Skin v2 digulung balik 2026-11-03 (memori `project_skin_rolled_back_2026-11-03`): baca sebelum menyentuh desain.
- Tahun inkorporasi PT: `null` (DEC-002). Jangan isi slot itu dengan tahun apa pun.
