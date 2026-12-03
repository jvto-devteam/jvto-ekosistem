# Delta strategi 2026-12-03 — W2: kontrak fan-out answer block + fanout-coverage.json + gate G6

Branch: `feat/strategy-delta`, di atas commit W1 `54344f0` (`feat(schema): legislation nodes, safety/permit
matrix, 7 parity gates`). Batch ini **sudah di-commit lokal** (`6d726988`), lalu `main` dimuat ulang (`df9e99de`)
dan skrip yang hilang dikembalikan (`1815364f`). **Belum di-push**; push tetap gerbang pemilik.

Sumber pekerjaan: `state/handoff-2026-12-03-strategi-delta.md` §4 baris W2, `state/PRIORITIES.md` G6 + L3, dan
spesifikasi answer block di `docs/research/2026-11-26-strategi-jvto-gantikan-seek-sophie.md` baris 570–587.

## 1. Yang sudah ada sebelum batch ini (tidak dibangun ulang)

| Hal | Bukti |
|---|---|
| 22 blok Ijen, 22 Bromo, 20 Tumpak Sewu dengan `claimRefs`, `group`, `queryOwner` | `destination-knowledge/*.content.json`; dijaga `answer-block-claim-refs.test.mjs` |
| Answer block tampil di pilar + FAQPage | jvto-web `DestinationAnswerBlocks.tsx`; ekosistem `build-destination-schema.mjs` menulis FAQPage dari blok yang sama |
| Satu rumah jawaban per sub-pertanyaan | `check:single-home` (family + cross-family), `link-graph` |

## 2. Yang ditambahkan batch ini

### 2.1 Kontrak tiga field pada answer block

27 blok (9 per pilar: Ijen, Bromo, Tumpak Sewu) sekarang membawa:

```json
{
  "fanoutTags": ["ijen health certificate", "surat keterangan sehat", "doctor letter for ijen"],
  "facts": [{ "claimRef": "bbksda-se-35", "value": "SE.35/K2/BIDTEK.1/KSA/1/2024" }],
  "scope": {
    "answers": ["access-requirement"],
    "notHere": [{ "topic": "How the health screening is done on tour", "home": "/travel-guide/ijen-health-screening" }]
  }
}
```

| Field | Arti | Dijaga oleh |
|---|---|---|
| `fanoutTags[]` | sinonim pencarian untuk passage itu (huruf kecil, ≤8, unik) | G6 tag hygiene |
| `scope.answers[]` | kunci tema kanonik dari `fanout-coverage.json` yang dijawab blok ini | G6 cell coverage |
| `scope.notHere[]` | sub-pertanyaan yang dijawab di halaman lain: `{topic, home}`, `home` wajib rute nyata **dan** sudah ditautkan di blok | G6 notHere |
| `facts[]` | angka/identifier yang disebut passage, terikat ke sumbernya | G6 facts |

Dua bentuk `claimRef` pada `facts[]`, keduanya diverifikasi:
1. `destination.<slug>.<path>` → nilainya harus **sama** dengan field di `<slug>.content.json` (mis.
   `destination.ijen-crater.altitude` = 2386). Jadi angka passage tidak bisa menyimpang dari SSOT.
2. id klaim yang sudah ada (`nib`, `bbksda-se-35`) → harus ada di `claimRefs` blok itu, dan nilainya harus
   muncul verbatim di teks blok.

Tidak ada teks yang dibaca pengunjung yang berubah: `question`, `answer`, `body_md` tidak disentuh.

### 2.2 `destination-knowledge/fanout-coverage.json`

Kontrak cakupan: 8 tema (G6) × 3 pilar. Tema diberi kunci generik supaya pilar yang tidak punya fenomena
tertentu tidak dipaksa berbohong; label per pilar tetap berasal dari blok yang sudah ada.

| Tema (G6) | Ijen | Bromo | Tumpak Sewu |
|---|---|---|---|
| `height` | height-location | height-location | height |
| `access-requirement` | health-certificate-mandatory | bromo-health-certificate | entrance-fees |
| `open-today` | is-ijen-open-today | is-bromo-open-today | rain-closure |
| `signature-experience` | blue-fire-when | sunrise-viewpoints | viewpoint-or-descent |
| `difficulty` | hike-difficulty | crater-rim-steps | canyon-descent |
| `hazard` | gas-mask | families-safety | is-tumpak-sewu-dangerous |
| `operator` | who-operates | who-operates | who-operates |
| `from-bali-surabaya-price` | from-surabaya + from-bali | from-surabaya + from-bali | from-surabaya + from-bali |

Tema yang benar-benar tidak ada di sebuah pilar dapat ditandai `{ "notApplicable": "<alasan>" }`. Sel itu
**tidak** dihitung sebagai cakupan, dan alasannya wajib diisi — jadi lubang tidak bisa disembunyikan. Saat ini
tidak ada sel `notApplicable`: ketiga pilar menjawab kedelapan tema.

### 2.3 Gate G6

`scripts/lib/fanout-contract.mjs` (murni, tanpa I/O) + `scripts/check-schema-parity.mjs` aturan `G6`.

- **Rendered, bukan sekadar tertulis:** blok yang dipetakan harus lolos `usableAnswerBlocks`
  (id+question+answer) **dan** pertanyaannya harus ada di `FAQPage` hasil build
  (`5-experience-engine/json-ld/pages/destinations__<slug>.schema-output.json`). Kalau builder membuang blok,
  sel itu hilang dan G6 gagal.
- Pilar + rutenya harus ada di `route-output-index.json`; setiap tema wajib punya sel eksplisit di setiap
  pilar (tidak ada tema yang hilang diam-diam).
- `notHere`: `home` harus rute nyata, bukan halaman sendiri, dan sudah ditautkan di `answer`/`body_md`.
- `facts`: nilai harus sama dengan sumber (bentuk 1) atau muncul di teks (bentuk 2); `claimRef` ganda ditolak.
- Tema yang dideklarasikan tetapi tidak dipakai pilar mana pun (tanpa `notApplicable`) ditolak.

Output sekarang:

```
ok   G6 fan-out coverage — 24/24 cells on 3 pillars
```

### 2.4 Test pembuktian gate bisa gagal

`scripts/test/fanout-contract.test.mjs` — 14 skenario, tiap cacat disuntik ke fixture yang lolos:

blok tidak ada; `scope.answers` tidak memuat tema; pertanyaan tidak ada di FAQPage; sel hilang; sel
`blocks`+`notApplicable` sekaligus; `notApplicable` tanpa alasan; tag bukan frasa huruf kecil; tag ganda; tag
kosong; `scope` tanpa `fanoutTags`; `notHere` ke rute tak dikenal / ke halaman sendiri / tidak ditautkan;
`facts` nilainya beda dari sumber, path tidak ada, menunjuk pilar lain, `claimRef` di luar `claimRefs`, nilai
tidak disebut di teks; tema tanpa pilar; pilar G6 yang tidak dideklarasikan. Terakhir: kontrak repo asli harus
`24/24` tanpa kegagalan.

Ditambahkan manual ke rantai `test:schema` di `package.json` (setelah `link-graph.test.mjs`).

### 2.5 Registry exposure

`5-experience-engine/contracts/data-exposure-registry.json`:

- entri berkas baru `destination-knowledge/fanout-coverage[.]json` → `internal` / `process` (dibaca gate, tidak
  mencetak apa pun sendiri);
- `proof` `answerBlocks` diperluas: field fan-out ikut di blok yang sudah dirender, dan G6 membuktikannya.

## 3. Verifikasi

```bash
cd D:/jvto-ekosistem
node scripts/test/fanout-contract.test.mjs      # 14 skenario + 24/24 di repo
node scripts/check-schema-parity.mjs            # R1,R2,R4,R6,R7,R8,R9,G6 — semua ok
npm run validate:schema                         # 343 rute, 0 violations
node scripts/test/data-exposure-registry.test.mjs
node scripts/test/answer-block-claim-refs.test.mjs
npm run check:single-home                       # family + cross-family
npm run preflight                               # exit 0 (stamp dikunci, lihat §4)
```

## 4. Catatan kerja (jebakan yang ditemui di batch ini)

1. **`npm run preflight` merender.** `check:determinism` menjalankan renderer sungguhan, jadi ia menulis ulang
   `5-experience-engine/**` + `public/llms.txt`. Renderer kini menulis LF sedangkan worktree yang dikomit CRLF,
   sehingga `git status` menandai ~400 berkas meski `git diff` kosong (byte blob identik dengan HEAD, dibuktikan
   `git hash-object --no-filters` vs `git rev-parse HEAD:<path>`). Obatnya:
   `git checkout -- 5-experience-engine/json-ld 5-experience-engine/public-website 5-experience-engine/knowledge-feed 5-experience-engine/manifests public/llms.txt`.
   Jalankan preflight dengan `JVTO_GENERATED_AT` terkunci bila ingin menghindari churn `generated_at`.
2. **Ukuran diff yang benar untuk batch ini:** 6 berkas berubah (3 content.json, registry, package.json,
   check-schema-parity.mjs) + 3 berkas baru. Tidak ada output generated yang berubah isi.
3. Jangan menambah field fan-out pada blok yang tidak dipetakan tanpa menambah sel — G6 memeriksa semua blok
   yang membawa field itu, jadi blok liar ikut divalidasi (dan bisa gagal).
4. `.git/index` tidak bisa ditulis dari shell sandbox (mode workspace-write); `git status` bisa menampilkan entri
   `M` palsu sampai `git checkout` dijalankan dengan akses penuh.
5. **Merge 2026-12-04:** konflik nyata hanya 3 berkas. Menyelesaikan `package.json` dengan "ambil sisi main"
   menghapus `check:schema-parity`, `test:schema-parity`, `test:ymyl` dan tiga langkah terakhir `preflight`;
   `verify-jvto.test.mjs` menangkapnya dan skrip dikembalikan di `1815364f`. Konflik builder diselesaikan dengan
   menyimpan kedua fungsi (`safetyRequirements`/`legislationNode` dari W1, `isRenderableGalleryItem` dari main).

## 5. Yang belum (urutan berikutnya)

1. **W2.4** — passage kru dari kutipan lama (`crew-reviews.json`, `reviews.json` → answer block); disetujui
   pemilik 2026-12-03; selesai bila `check:single-home` hijau + paritas live.
2. **W3.2** — `jvto-web/scripts/validate-dom-parity.mjs` (R3). Termasuk: pilar menampilkan baris "covered
   elsewhere" dari `scope.notHere` (sekarang datanya ada, renderer web belum ada) dan bukti DOM bahwa passage
   fan-out benar-benar tampil.
3. **W1.3** — entitas `pvmbg` + `place-east-java` di `external-entities.json` (QID diverifikasi dulu).
4. **W4** — `PRIORITIES.md` + `goals.json` (P6-RULES-PARITY, P6-SAFETY-MATRIX, bukti G6 24/24) + laporan
   penutupan klaim dokumen.

## 6. Kepatuhan

- Tidak ada rute baru/dihapus: `route-output-index.json` tetap 343 entri, asersi `deploy-vps.yml` tidak berubah.
- Tidak ada perubahan `.github/workflows/*` maupun mode deploy.
- Tidak ada push, tidak ada commit.
- Tidak ada teks tampak baru; yang berubah hanya metadata blok yang sudah dirender.
