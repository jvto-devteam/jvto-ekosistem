# Handoff 2026-12-03 — Strategi JVTO, batch W1 + gate paritas (commit lokal, belum di-push)

Baca berkas ini pertama di sesi berikutnya. Sumber pekerjaan:
`E:/Users/JAVA VOLCANO/Downloads/Strategi JVTO gantikan Seek Sophie.md`
(salinan kanonik di repo: `docs/research/2026-11-26-strategi-jvto-gantikan-seek-sophie.md`).

## 1. Keadaan sekarang

| Hal | Nilai |
|---|---|
| Repo | `D:/jvto-ekosistem` |
| Branch | `feat/strategy-delta` (dibuat dari `main` b3efce07) |
| Commit | satu commit di `feat/strategy-delta` (`git log -1`), **belum di-push** |
| Push/deploy | belum ada |
| Perubahan | 11 file berubah (219+/12−) + 6 file baru |
| Verifikasi terakhir | `npm run preflight` exit 0; `npm run verify:jvto` 15/15 ok; `validate:schema` 343 rute 0 violations |

Berkas baru:
- `1-knowledge-and-evidence-core/policies/legislation.json`
- `1-knowledge-and-evidence-core/destination-knowledge/safety-permit-matrix.json`
- `scripts/check-schema-parity.mjs`
- `scripts/test/schema-parity.test.mjs`
- `scripts/test/ymyl-language.test.mjs`
- `docs/research/2026-12-03-strategi-delta-w1.md`

Berkas berubah: `package.json`, `scripts/verify-jvto.mjs`, `scripts/lib/build-destination-schema.mjs`,
`scripts/generate-destination-schema.mjs`, `5-experience-engine/contracts/schema-route-groups.json`,
`5-experience-engine/contracts/data-exposure-registry.json`, dan 5 output
`5-experience-engine/json-ld/pages/destinations__*.schema-output.json`.

## 2. Jangan lakukan ini (jebakan yang sudah ditemui)

1. **Jangan `git add -A` tanpa memeriksa.** Render tanpa stempel membuat ~400 file berubah hanya karena
   `generated_at`. Selalu render dengan stempel tetap:
   `$env:JVTO_GENERATED_AT="2026-12-02T06:01:59.000Z"` lalu `npm run render:web-content`.
   Ukuran diff yang benar: 11 file berubah + 6 file baru.
2. **Jangan menambah berkas JSON di core 1–4 tanpa status exposure.** `data-exposure-registry.test.mjs`
   akan gagal; tambahkan entri `{pattern, status, proof}` lebih dulu.
3. **Jangan menambah/menghapus rute.** `route-output-index.json` harus tetap 343 entri; angka asersi
   `deploy-vps.yml` tidak boleh berubah di batch ini.
4. **Jangan mengubah `.github/workflows/*`** — perubahan workflow adalah gerbang keputusan pemilik.
5. `jvto-web` sedang di branch `feat/nav-followups` dengan `.claude/launch.json` termodifikasi.
   Jangan menumpang branch itu; buat branch baru dari `origin/main`.

## 3. Langkah pertama di sesi baru

```bash
cd D:/jvto-ekosistem
git status --porcelain          # harus 11 M + 6 ?? (plus 3 untracked lama)
git rev-parse --abbrev-ref HEAD # feat/strategy-delta
npm run preflight               # harus exit 0 sebelum apa pun
```

Commit lokal sudah dibuat dengan perintah di bawah (referensi; mengulanginya akan membuat commit kosong):

```bash
git add package.json scripts/verify-jvto.mjs scripts/check-schema-parity.mjs \
        scripts/test/schema-parity.test.mjs scripts/test/ymyl-language.test.mjs \
        scripts/lib/build-destination-schema.mjs scripts/generate-destination-schema.mjs \
        5-experience-engine/contracts/schema-route-groups.json \
        5-experience-engine/contracts/data-exposure-registry.json \
        5-experience-engine/json-ld/pages/destinations__*.schema-output.json \
        1-knowledge-and-evidence-core/policies/legislation.json \
        1-knowledge-and-evidence-core/destination-knowledge/safety-permit-matrix.json \
        docs/research/2026-12-03-strategi-delta-w1.md
git commit -m "feat(schema): legislation + safety/permit matrix, 7 parity gates"
```

## 4. Lanjutan yang belum dikerjakan (urutan yang disarankan)

| # | Pekerjaan | Titik masuk | Selesai bila |
|---|---|---|---|
| W2 | Kontrak fan-out pada answer block (`scope.notHere`, `fanoutTags`, `facts[]`) + `fanout-coverage.json` + gate G6 | `destination-knowledge/*.content.json`, `build-destination-schema.mjs`, `data-exposure-registry.json` (tambah field) | 8 tema × 3 pilar punya ≥1 blok yang benar-benar dirender |
| W2.4 | Passage kru dari kutipan lama (disetujui pemilik 2026-12-03) | `crew-reviews.json`, `reviews.json` → answer block | `check:single-home` + paritas live |
| W3.2 | `validate-dom-parity.mjs` di jvto-web (R3) | `D:/jvto-web/scripts/`, `package.json` | FAQPage/Offer/nama tur/judul hari/Person tampil verbatim di DOM |
| W1.3 | Entitas `pvmbg` + `place-east-java` | `external-entities.json` (`definedOn`, QID diverifikasi) | test entity-weave tetap hijau |
| W4 | `PRIORITIES.md` + `goals.json` (P6-RULES-PARITY, P6-SAFETY-MATRIX) + laporan penutupan | `state/` | tabel klaim dokumen 100% berstatus |

## 5. Gerbang pemilik

- Commit & push ke `main` / `live`: butuh kata pemilik per kali (push = deploy).
- OD-1 rute things-to-do Ijen, OD-3 Wikidata, OD-4 ulasan first-party: masih terbuka.
- Deploy ekosistem lebih dulu dari web, tidak berdekatan.
