# Delta strategi 2026-12-03 — W1 (data kebenaran) + gate paritas

Branch: `feat/strategy-delta` (belum di-commit, menunggu kata pemilik).
Sumber: `E:/Users/JAVA VOLCANO/Downloads/Strategi JVTO gantikan Seek Sophie.md`
(salinan repo: `docs/research/2026-11-26-strategi-jvto-gantikan-seek-sophie.md`).

## 1. Yang sudah ada sebelum batch ini (tidak dibangun ulang)

| Klaim dokumen | Bukti sudah selesai |
|---|---|
| `TouristDestination`, ItemList `#tour`, `dateModified` di pilar | `scripts/lib/build-destination-schema.mjs` (OD-D 2026-11-30) |
| Hari tur merujuk `#attraction` | `scripts/lib/build-tourist-trip.mjs:112-114` |
| `aggregateRating` keluar dari Organization | `org-rating-removed`; jvto-web `PageJsonLdCombined.tsx:130` |
| Person `#person` tunggal | `P1-GRAPH-IDS` |
| `lastmod`/`dateModified` dari `lastReviewed` | `P0-LASTMOD` |
| Answer block 8 tema, foto ber-`creator` | `P1-IJEN-ANSWERS`, `P2-CREW-FIELD` |

## 2. Yang ditambahkan batch ini

### 2.1 Sumber baru

- `1-knowledge-and-evidence-core/policies/legislation.json` — tiga instrumen (SE.35, SE.1658, SE.2047):
  identifier, tanggal, otoritas (`bbksda-jatim`), deskripsi, `citation[]`, dan `isBasedOn` hanya bila
  dokumen benar-benar dipegang (SE.35 tidak; keputusan `se-35-document-not-chased`).
- `1-knowledge-and-evidence-core/destination-knowledge/safety-permit-matrix.json` — satu baris per syarat
  masuk: Ijen (health certificate `every-guest`, `conditional: false`, `validityWindow: null`;
  `crater-access: rim-only`; `crater-reopening`), Bromo (tiket taman, praktik operator), dan tiga
  destinasi lain dengan `requirements: []` + catatan eksplisit (tidak ada izin statutori yang tercatat).
- Keduanya didaftarkan di `5-experience-engine/contracts/data-exposure-registry.json` (status `shown`
  + proof), karena test `data-exposure-registry` menolak berkas JSON baru tanpa status.

### 2.2 Graph

`build-destination-schema.mjs` sekarang menerima `regulatory: { legislationByKey, entitiesByKey, safety }`
dan:

- menambahkan `PropertyValue` dari matriks ke `TouristAttraction.additionalProperty`
  (mis. "Health certificate — Mandatory for every guest before crater entry");
- menambahkan satu node `Legislation` per `legalBasis` yang dipakai pilar itu, dengan
  `@id .../entity/#legislation-<key>`, `legislationIdentifier`, `legislationDate`,
  `legislationPassedBy` (referensi lintas-halaman ber-`@type`+`name`, bukan `@id` telanjang),
  `citation[]`, dan `isBasedOn` untuk dokumen yang dipegang.
- `generate-destination-schema.mjs` membaca ketiga berkas dan mencatatnya di `source_trace.source_files`.

Hasil: `/destinations/ijen-crater` = 13 node, 3 di antaranya `Legislation`; graph 33 KB.
Kontrak `destinations/detail` menerima `Legislation` sebagai `optionalTypes` (bukan required, agar
pilar tanpa regulasi tidak gagal).

### 2.3 Gate baru

| Gate | Berkas | Isi |
|---|---|---|
| `check:schema-parity` | `scripts/check-schema-parity.mjs` | R1 `@id` resolution, R2 rating eligibility, R4 date honesty, R6 locked facts, R7 type discipline, R8 canonical name, R9 status freshness |
| `test:schema-parity` | `scripts/test/schema-parity.test.mjs` | membuktikan gate **bisa gagal**: 4 salinan graph dengan cacat yang disuntik (rating di Organization, timestamp di `dateModified`, `@id` telanjang, `MedicalProcedure`) → exit 1 |
| `test:ymyl` | `scripts/test/ymyl-language.test.mjs` | frasa hedge terlarang di permukaan Ijen + `validityWindow` wajib `null` |

Ketiganya masuk rantai `preflight` dan `check:schema-parity` masuk `STEPS` `verify-jvto.mjs`, sehingga
`npm run verify:jvto` (perintah tunggal lintas repo) ikut menjalankannya.

## 3. Verifikasi

```bash
cd jvto-ekosistem
node scripts/generate-destination-schema.mjs     # 5 pilar ditulis ulang
npm run validate:schema                          # 343 rute, 0 violations
node scripts/check-schema-parity.mjs             # 7/7 rule ok
node scripts/test/schema-parity.test.mjs         # 4 cacat tersuntik terdeteksi
node scripts/test/ymyl-language.test.mjs
npm run preflight                                # hijau
```

## 4. Yang belum (urutan berikutnya)

1. **W2** — kontrak fan-out pada answer block (`scope.notHere`, `fanoutTags`, `facts[]`) +
   `fanout-coverage.json` + gate G6; lalu passage kru dari kutipan lama (disetujui pemilik 2026-12-03).
2. **W3.2** — `jvto-web/scripts/validate-dom-parity.mjs` (R3: FAQPage text, Offer.price, nama tur,
   judul hari, `answerFirst`, nama Person tampil verbatim di DOM).
3. **W1.3** — entitas `pvmbg` dan `place-east-java` di `external-entities.json` (QID harus diverifikasi;
   belum ditambahkan agar `/entity` dan test entity-weave tidak berubah tanpa keputusan).
4. **W4** — entri `PRIORITIES.md`/`goals.json` (P6-RULES-PARITY, P6-SAFETY-MATRIX) + laporan penutupan
   klaim dokumen; verifikasi baseline AI multi-negara.
5. **Gerbang pemilik** — commit/push, dan keputusan OD-1 (rute things-to-do), OD-3 (Wikidata), OD-4
   (ulasan first-party).

## 5. Catatan kepatuhan

- Tidak ada rute baru/dihapus; `route-output-index.json` tetap 343 entri.
- Tidak ada perubahan `.github/workflows/*`, `deploy-vps.yml`, atau angka asersi rute.
- Tidak ada teks tampak baru: satu-satunya perubahan yang terlihat pembaca adalah baris
  `additionalProperty` di JSON-LD, yang isinya berasal dari berkas sumber di repo ini.
