# Handoff 2026-11-20: audit IA & SSOT dipetakan, diukur ulang, diputuskan

**Hasil:** audit luar "JVTO - Audit Arsitektur Informasi & SSOT Master (2026)" sudah dijejak ke kedua repo untuk 26 Page_ID, empat kontradiksi aturannya diukur ulang, dan enam keputusan pemilik tercatat. Belum ada yang di-commit atau di-push. Satu perubahan kode menunggu: redirect `/privacy-policy` di jvto-web.

Potret pengukuran: jvto-ekosistem `94c3553c` (cabang `chore/data-hygiene`), jvto-web `5aec52a4` (cabang lokal `fix/pdp-itinerary-first`, bukan `live`), produksi diambil 2026-11-20.

## Jangan diulang

- **Jangan bangun `ssot-entities-and-rules.json` atau `page-registry.json`** seperti rancangan audit. Fungsinya sudah dijalankan `fact-registry.json` + `reconcile:facts`, `check:single-home`, dan `route-output-index.json`.
- **Jangan kerjakan workstream "rule drift" audit.** Terukur 2026-11-20: redaksi gangguan penerbangan, urutan Document Precedence (5 vs 4 tingkat) dan batas transfer credit sudah sama di sumber dan di produksi. Rincian: `.audit/discovery/e1-recheck-results.md`.
- **Jangan cari `app/[lang]`** di jvto-web. Tidak ada; rute ada di `src/app/(website)/**/page.tsx`.
- **WHY-07 `/why-jvto/proof-transparency` sudah selesai:** produksi 308 ke `/verify-jvto` (`next.config.ts:191-195`).

## Keputusan pemilik (tercatat di `state/goals.json` → `decisions[]`, 2026-11-20)

| id | Isi |
|---|---|
| `ia-audit-travel-guide-keeps-eleven-guides` | TG-11 dan TG-12 tetap halaman sendiri; 301 usulan audit tidak dijalankan |
| `privacy-policy-legacy-url-redirects` | `/privacy-policy` → `/policy/privacy`, permanen; pengecualian atas "no new 301s" |
| `verify-jvto-is-the-next-page-family` | `/verify-jvto` keluarga berikutnya yang dijejak |
| `review-permalinks-stay-indexed` | Permalink ulasan tetap terindeks; `noindex` usulan audit tidak dipakai |
| `policy-hub-precedence-shown-twice-until-gate-changes` | Document Precedence tetap tampil dua kali sampai gerbang deploy diubah dulu |
| `six-questions-block-stays-on-its-pages` | Blok Six Questions tetap di halamannya |

Backlog baru: `ia-ssot-audit-2026-11-20` (open).

## Terverifikasi (angka)

- 26 Page_ID: 22 cocok di tiga lapis; TG-11 dan TG-12 dilayani (HTTP 200) walau audit merencanakan 301; WHY-07 dialihkan; `/privacy-policy` 404 di produksi.
- 91 token fakta audit diperiksa: 64 di file halaman, 22 di file lain domain 1, 5 tidak ditemukan (`95/5` dua kali, `reviews/63`, `reviews/374`, `987-3-7701-7881-0`). Pencocokan harfiah.
- Alat penjaga hari ini: `check:single-home` 0 kelompok baru; `reconcile:facts` 10 fakta, 529 file, tanpa konflik; `closure-remedy-single-rule.test.mjs` lulus.
- Blok Six Questions tampak di 6 dari 12 halaman yang diambil; Document Precedence tampil 2 kali di `/policy`.

## Belum diverifikasi

- Klaim audit non-struktur: duplikasi lintas klaster, batas peran MECE, urutan heading, zonasi CTA.
- jvto-web cabang `live` (yang dipotret cabang lokal).
- Tampilan tiga peta Archify (hanya gerbang otomatis yang lulus).
- Indeks Google, GSC, GA4: tidak diperiksa; angka metrik berasal dari workbook audit.

## Pekerjaan jvto-web: redirect sudah di-commit lokal, belum di-push

Cabang `fix/privacy-policy-redirect` (dari `origin/live` `5ce9a1e7`), worktree `D:\jvto-web-privacy-redirect`. `node scripts/validate.mjs routes` lulus (0 gagal). Belum di-build dan belum di-push; produksi masih 404 sampai cabang ini masuk `live`. Sesudah merge: `git worktree remove /d/jvto-web-privacy-redirect`.

Cara mengulang dari nol, bila cabang itu hilang:

```bash
cd /d/jvto-web && git fetch --all && git status --short && git log --oneline origin/live..HEAD
```

Lalu, di cabang baru dari `origin/live`, tambahkan ke larik `redirects()` di `next.config.ts` (di dekat aturan `/why-jvto/proof-transparency`, baris 191-195 pada `5aec52a4`):

```ts
      // Owner decision 2026-11-20 (privacy-policy-legacy-url-redirects): legacy URL, 404 on production.
      {
        source: "/privacy-policy",
        destination: "/policy/privacy",
        permanent: true,
      },
```

- Sebelum: `curl -s -o /dev/null -w "%{http_code}" https://javavolcano-touroperator.com/privacy-policy` → `404` (terukur 2026-11-20).
- Selesai berarti: URL yang sama mengembalikan `308` dengan tujuan `/policy/privacy`, dan kontrol `/policy/privacy` tetap `200`.
- Gerbang: `npm run build`, `npm run validate routes`; push ke `live` butuh persetujuan pemilik dan tidak berdekatan dengan deploy ekosistem.
- Catatan: cabang lokal jvto-web sekarang membawa dua file berubah milik sesi lain (`.claude/launch.json`, `CLAUDE.md`). Jangan di-stage.

## Berkas sesi ini

Semua di `.audit/` (untracked, belum punya rumah terlacak):

- `discovery/`: `ekosistem-inventory.json`, `web-inventory.json`, `page-id-map.json`, `layer-trace.md`, `handover-report.md`, `consolidation-and-goal-map.md`, `e1-recheck-results.md`.
- `archify/`: tiga peta HTML, IR di `archify/ir/`, `validation-receipts.json`.
- `tools/`: skrip pengukur (`g1.mjs`, `g5.mjs`, `xlsx.mjs`, `e1-live.mjs`, `record-e2-decisions.mjs`), `audit-sheets.json`, `e1-live.json`.

Yang berubah di path terlacak: `state/goals.json` (+6 keputusan, +1 backlog, `updated`), dan file handoff ini (baru). Belum di-commit.

## Satu keputusan yang dibutuhkan

Commit `state/goals.json` + handoff ini ke `chore/data-hygiene`, dan apakah `.audit/discovery` + `.audit/tools` ikut dipindah ke `state/qa/ia-ssot-audit-2026-11-20/` di commit yang sama. Commit ke `main` memicu deploy; cabang ini tidak.

## Langkah berikut, berurutan

1. Redirect `/privacy-policy` di jvto-web (di atas).
2. Jejak keluarga `/verify-jvto` dengan `.audit/tools/g1.mjs` + `g5.mjs` (tambahkan baris Page_ID-nya ke daftar di `g1.mjs`).
3. Ukur klaim audit non-struktur dengan `npm run audit:render-quality` di jvto-web sebelum ada yang masuk backlog.
