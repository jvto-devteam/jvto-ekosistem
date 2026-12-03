# Handoff 2026-12-04 — W2 kontrak fan-out + gate G6 (commit lokal belum ada, belum di-push)

Baca berkas ini pertama di sesi berikutnya. Pendahulu: `state/handoff-2026-12-03-strategi-delta.md` (W1).

## 1. Keadaan sekarang

| Hal | Nilai |
|---|---|
| Repo | `D:/jvto-ekosistem` |
| Branch | `feat/strategy-delta` |
| Commit terakhir | `54344f0` `feat(schema): legislation nodes, safety/permit matrix, 7 parity gates` (W1, belum di-push) |
| Perubahan W2 | **belum di-commit**: 6 berkas berubah + 3 baru (lihat `docs/research/2026-12-03-strategi-delta-w2.md`) |
| Push/deploy | belum ada |
| Verifikasi | `npm run preflight` exit 0; `check:schema-parity` 8/8 ok (G6 24/24 sel, 3 pilar); `validate:schema` 343 rute 0 violations |

Berkas baru W2:
- `1-knowledge-and-evidence-core/destination-knowledge/fanout-coverage.json`
- `scripts/lib/fanout-contract.mjs`
- `scripts/test/fanout-contract.test.mjs`
- `docs/research/2026-12-03-strategi-delta-w2.md`

Berkas berubah W2: tiga `destination-knowledge/*.content.json` (27 blok dapat `fanoutTags`/`facts`/`scope`),
`5-experience-engine/contracts/data-exposure-registry.json`, `package.json` (test baru di rantai `test:schema`),
`scripts/check-schema-parity.mjs` (aturan G6).

## 2. Jangan lakukan ini

1. **`npm run preflight` merender** (`check:determinism`). Renderer menulis LF, worktree dikomit CRLF, jadi
   `git status` menandai ~400 berkas padahal `git diff` kosong. Setelah preflight jalankan:
   `git checkout -- 5-experience-engine/json-ld 5-experience-engine/public-website 5-experience-engine/knowledge-feed 5-experience-engine/manifests public/llms.txt`
   (atau jalankan preflight dengan `JVTO_GENERATED_AT` terkunci).
2. **`git add -A` tanpa memeriksa.** Ukuran diff W2 yang benar: 6 M + 3 baru.
3. Jangan menambah/menghapus rute (343), jangan menyentuh `.github/workflows/*`.
4. `jvto-web` jangan ditumpangi branch lama; mulai dari `origin/main`.

## 3. Langkah pertama di sesi baru

```bash
cd D:/jvto-ekosistem
git rev-parse --abbrev-ref HEAD      # feat/strategy-delta
git log -1 --oneline                 # 54344f0 (W2 belum di-commit)
git diff --name-only                 # 6 berkas; 406 entri status lain = artefak stat (konten identik HEAD)
npm run preflight                    # exit 0 (lihat §2 soal render)
```

## 4. Lanjutan

| # | Pekerjaan | Titik masuk | Selesai bila |
|---|---|---|---|
| W2.4 | Passage kru dari kutipan lama (disetujui pemilik 2026-12-03) | `crew-reviews.json`, `reviews.json` → answer block | `check:single-home` + paritas live |
| W3.2 | `validate-dom-parity.mjs` (R3) + render `scope.notHere` di pilar | `D:/jvto-web/scripts/`, `package.json` | FAQPage/Offer/nama tur/judul hari/Person tampil verbatim di DOM |
| W1.3 | Entitas `pvmbg` + `place-east-java` | `external-entities.json` | test entity-weave hijau |
| W4 | `PRIORITIES.md` + `goals.json` (P6-RULES-PARITY, P6-SAFETY-MATRIX, bukti G6 24/24) | `state/` | tabel klaim dokumen 100% berstatus |

## 5. Gerbang pemilik

- Commit & push ke `main`: butuh kata pemilik per kali (push = deploy).
- OD-1 (rute things-to-do Ijen), OD-3 (Wikidata), OD-4 (ulasan first-party) masih terbuka.
- Deploy ekosistem lebih dulu dari web, tidak berdekatan.
