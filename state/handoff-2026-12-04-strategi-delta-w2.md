# Handoff 2026-12-04 — W2 fan-out + G6, sudah di-commit dan sudah dimuat ulang dari main

Baca berkas ini pertama di sesi berikutnya, lalu `state/PRIORITIES.md` dan `state/owner-preferences.md`.
Pendahulu: `state/handoff-2026-12-03-strategi-delta.md` (W1).

## 1. Keadaan sekarang

| Hal | Nilai |
|---|---|
| Repo | `D:/jvto-ekosistem` |
| Branch | `feat/strategy-delta` |
| Commit terakhir | `1815364f` fix(package): restore W1 parity scripts dropped by the merge |
| Riwayat branch | `54344f0` W1 → `6d726988` W2 → `df9e99de` merge `origin/main` → `1815364f` fix |
| Posisi vs origin/main | **0 di belakang, 4 di depan** (sudah dimuat ulang 2026-12-04) |
| Push/deploy | **belum ada**; `main` produksi = `b3028d77`, tidak tersentuh |
| Verifikasi | `npm run preflight` exit 0 (8 aturan paritas, G6 24/24); `npm run verify:jvto` 15/15; 343 rute; worktree bersih |
| Backup | branch `backup/strategy-delta-2026-12-04` (sebelum merge) |

## 2. Apa yang sudah selesai

- **W1** (commit `54344f0`): `policies/legislation.json`, `destination-knowledge/safety-permit-matrix.json`,
  node `Legislation` + `additionalProperty` di pilar, `check-schema-parity` (R1,R2,R4,R6,R7,R8,R9),
  `schema-parity.test.mjs`, `ymyl-language.test.mjs`.
- **W2** (commit `6d726988`): kontrak `fanoutTags`/`facts[]`/`scope.answers+notHere` pada 27 blok (9 per pilar),
  `destination-knowledge/fanout-coverage.json` (8 tema × 3 pilar = 24 sel), aturan **G6** di
  `check-schema-parity.mjs` (dinilai pada FAQPage hasil build), `fanout-contract.test.mjs` (14 cacat tersuntik),
  registry exposure, `docs/research/2026-12-03-strategi-delta-w2.md`.
- **Merge main** (`df9e99de`): 21 commit main masuk. Konflik nyata hanya 3 berkas, semuanya "tambah-tambahan":
  `scripts/lib/build-destination-schema.mjs` (kita: `safetyRequirements`+`legislationNode`; main:
  `isRenderableGalleryItem` → simpan keduanya), `package.json` (rantai `test:schema` → ambil main lalu tambah
  `fanout-contract.test.mjs`), `data-exposure-registry.json` (entri kita + entri trip-photo main → simpan keduanya).
- **Fix pasca-merge** (`1815364f`): `package.json` sisi main menghapus `check:schema-parity`, `test:schema-parity`,
  `test:ymyl` dan tiga langkah terakhir `preflight` → dikembalikan; `verify-jvto.test.mjs` yang menangkapnya.

## 3. Jebakan yang terbukti di sesi ini

1. **Resolusi konflik `package.json` dengan "ambil sisi main" menghapus skrip kita.** Setelah setiap merge
   `package.json`, bandingkan `scripts` dengan commit sebelumnya (`git show <commit>:package.json`).
2. **Render menulis LF, worktree dikomit CRLF.** `git status` bisa menandai ~400 berkas padahal `git diff` kosong
   (byte blob identik). Obat: `git checkout -- 5-experience-engine/json-ld 5-experience-engine/public-website
   5-experience-engine/knowledge-feed 5-experience-engine/manifests public/llms.txt`.
3. **Kunci cap waktu render** agar diff hanya berisi isi: `JVTO_GENERATED_AT='2026-12-03T03:01:24.000Z'`
   (stamp yang dipakai main). Hash identik terbukti: `git hash-object --no-filters` vs `git rev-parse HEAD:<path>`.
4. `npm run preflight` merender (lewat `check:determinism`) — jangan kaget melihat berkas generated berubah.

## 4. Langkah pertama di sesi baru

```bash
cd D:/jvto-ekosistem
git log -1 --oneline                  # 1815364f
git status --porcelain                # hanya 4 item lama (state/fix-ready, state/redesign-validation, .tmp.driveupload)
git rev-list --left-right --count origin/main...HEAD   # 0  4
npm run preflight                     # exit 0
```

## 5. Lanjutan (urutan yang disarankan)

| # | Pekerjaan | Titik masuk | Selesai bila |
|---|---|---|---|
| 1 | Merge ke `main` → deploy ekosistem (gerbang pemilik) | `git merge`, CI `deploy-vps.yml` | deploy sukses + `verify-live-parity` hijau |
| 2 | W3.2 `validate-dom-parity.mjs` + render `scope.notHere` di pilar | `D:/jvto-web` (branch dari `origin/live`) | FAQPage/Offer/nama tur/judul hari/Person tampil verbatim di DOM |
| 3 | W2.4 passage kru dari kutipan lama | `crew-reviews.json`, `reviews.json` | `check:single-home` + paritas live |
| 4 | W1.3 entitas `pvmbg` + `place-east-java` | `external-entities.json` | test entity-weave hijau |
| 5 | W4 `PRIORITIES.md` + `goals.json` (bukti G6 24/24) | `state/` | tabel klaim dokumen 100% berstatus |

## 6. Gerbang pemilik

- Push ke `main` = deploy, butuh kata pemilik per kali. Deploy ekosistem dulu, web kemudian, tidak berdekatan.
- `jvto-web` deploy dari branch `live`; lokal sedang di `feat/nav-followups` (+1 berkas) — jangan ditumpangi.
- OD-1 (rute things-to-do Ijen), OD-3 (Wikidata), OD-4 (ulasan first-party) masih terbuka.
- `gh` sudah login (`sambuko82`, scope `repo`+`workflow`); jangan minta token lewat chat.
