# Handoff sesi ekosistem, 2026-10-06

**Sesi berikutnya WAJIB membaca file ini di awal, sebelum menanyakan apa pun ke owner soal state proyek.** Mulai dari "verifikasi", bukan dari "tanya owner mau apa". Aturan kerja permanen ada di `CLAUDE.md`, bagian "Working rules".

Label: [terukur] = dijalankan dan dilihat hasilnya 2026-10-06; [terbaca] = dibaca dari kode/dokumen; [dugaan] = BELUM DIVERIFIKASI; [belum diuji] = perintah ditulis tapi belum dijalankan.
Semua perintah di bawah dijalankan dari `D:\jvto-ekosistem` (Git Bash) kecuali disebut lain.

## 1. Yang selesai dan live

Tiga commit di-push ke `main` (`96d5ab00..0408f6d0`). Deploy `37449630565` (untuk `84f67158`) dan `37450625172` (untuk `0408f6d0`) sama-sama `completed/success`; `/` dan `/health` mengembalikan 200 setelah keduanya.

| Commit | Isi | Bukti |
|---|---|---|
| `d5ff230e` | `propertyID` kredensial Organization sekarang akronim dalam kurung, bukan `name.split(" ")[0]` (`scripts/lib/build-organization.mjs`, fungsi `credentialPropertyId`). Tes regresi di `scripts/test/build-organization.test.mjs`. Dua keputusan (`all-inclusive-no-entry-prices-in-copy`, `english-first-credential-names`) dicatat di `state/goals.json`. | [terukur] tes merah di kode lama, hijau di kode baru; `npm run test:schema` exit 0; JSON-LD live `/` memuat `NIB`, `TDUP`, `Menkumham`, `SIP`, `BBKSDA`, dan 0 nilai `Business`/`Tourism`/`Medical`/`Surat` di 6 rute. |
| `84f67158` | Kalimat "For Ijen routes when current access rules require it." diganti "Required for every guest on Ijen routes." di `1-knowledge-and-evidence-core/tours/from-bali.source.json` dan `from-surabaya.source.json`. | [terukur] 0 sisa kalimat lama di `1-knowledge-and-evidence-core`; live di `/tours/from-surabaya` dan `/tours/from-bali`. |
| `0408f6d0` | Dua entri backlog baru di `state/goals.json` (lihat bagian 2). | [terukur] JSON valid, backlog 5 entri. |

Catatan: bug `propertyID` SIP sudah salah sebelum rename (`Surat` di render 2026-10-03). Menkumham dan BBKSDA tidak berubah.

## 2. Item terbuka (status persis akhir sesi)

### 2.1 `drift-reviewCount-at-id-pdp-why-jvto-reviews`: TETAP KE OWNER
Bukti tidak cukup, akar belum terkunci. Render lokal di `96d5ab00` berbeda dari output ter-commit: `reviewCount` 179→184 dan `@id` baru (`#review-N`, `#platform-*`) di 21 halaman `tours__`, plus perubahan di 251 file `why-jvto__reviews*`. Kandidat `a9975e66` (2026-10-04) belum terbukti penyebab tunggal. Detail di `state/goals.json`. **Jangan memperbaiki atau commit file render tanpa instruksi owner.**

Langkah verifikasi (aman dijalankan):
```bash
# 1. input tak berubah sejak render terakhir? (harapan: baris teratas 9b2faafa, tanggal 2026-10-03)
git log --format='%h %ad %an %s' --date=iso -3 -- 1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json
# 2. commit kode yang menyentuh render sejak itu (2026-10-06 hanya a9975e66 dan 32a4430d muncul)
git log --format='%h %ad %s' --date=short 9b2faafa..HEAD -- scripts/lib
# 3. apa yang disentuh a9975e66: file sumber why-jvto/our-team-*.source.json dan lib
git show --stat --format='%h %s' a9975e66
# 4. reproduksi (MENGUBAH working tree; undo ada di baris berikutnya)
npm run render:web-content && npm run render:llms
git diff --ignore-cr-at-eol --numstat | wc -l      # 2026-10-06: sekitar 375 file
git checkout -- 5-experience-engine public/llms.txt  # undo
```
Langkah yang BELUM dicoba [belum diuji]: render di worktree `a9975e66^` lalu `a9975e66`, bandingkan hasilnya, untuk memisahkan efek `a9975e66` dari penyebab lain.

### 2.2 `verify-jvto-propertyid-leaks-field-name`: belum diselidiki
JSON-LD live `/verify-jvto` memuat `propertyID` `registry_url` (8×) dan `value` (1×).

Verifikasi:
```bash
# konfirmasi gejala di produksi [terukur: 8 dan 1]
curl -s https://javavolcano-touroperator.com/verify-jvto | grep -oE '"propertyID" ?: ?"(registry_url|value)"' | sort | uniq -c
# apakah ekosistem yang menghasilkannya? [terukur 2026-10-06: 0 di output, 0 di scripts]
grep -c '"propertyID": "registry_url"' 5-experience-engine/json-ld/pages/verify-jvto.schema-output.json
grep -rln "registry_url" scripts
```
Kalau kedua `grep` tetap 0, penyebabnya kemungkinan di jvto-web [dugaan, BELUM DIVERIFIKASI]; lanjutkan di sesi jvto-web dengan `grep -rn "registry_url" /d/jvto-web/src` [belum diuji].

### 2.3 E5: TETAP KE OWNER

**`sip-document-personal-data`** (privasi pihak ketiga, bukti hukum). Aturan "tahan eksekusi akhir" berlaku. Rencana siap-jalan, eksekusi ditahan sampai owner approve:
1. Cari sumber kedua file: `grep -rln "SIP_DOKTER_AHMAD_IRWANDANU_2026" /d/jvto-ekosistem /d/jvto-web --include=*.json --include=*.mjs --include=*.ts --include=*.tsx` [belum diuji].
2. Simpan salinan asli di luar repo (undo).
3. Owner menetapkan bagian yang disamarkan; daftar di `goals.json` hanya tempat/tanggal lahir, alamat rumah, foto, dan NIP pejabat. Nomor SIP/STR, nama dokter, alamat praktik, kantor penerbit, dan blok tanda tangan elektronik TIDAK boleh disentuh.
4. Samarkan PDF dan PNG turunannya bersamaan; hitung ulang SHA-256 dan perbarui anchor di sumber kredensial.
5. Verifikasi: `npm run test:schema` (termasuk `hash-extension-pairing.test.mjs`, yang memeriksa dokumen terhadap file di disk), render PDF ke gambar dan periksa dengan mata (dokumen ini tidak punya teks yang bisa diekstrak).
6. Setelah deploy: `curl -sI` kedua URL harus 200 dan isinya sudah tersamarkan.
Undo: kembalikan salinan asli dan nilai hash lama.
Status saat ini [terukur]: `https://javavolcano-touroperator.com/screening/SIP_DOKTER_AHMAD_IRWANDANU_2026.pdf` dan `.../SCREENSHOT_SIP_DOKTER_AHMAD_IRWANDANU_2026.png` sama-sama `HTTP/1.1 200 OK`, jadi keduanya masih publik.

**`pdp-reviews-twelve-packages-unattributed`** (butuh data, bukan kode). Angka di `goals.json` sudah basi (menyebut 221 ulasan):
```bash
node -e 'const j=JSON.parse(require("fs").readFileSync("1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json","utf8"));const a=Array.isArray(j)?j:(j.reviews||j.records||[]);console.log("n=",a.length,"withPackageSlug=",a.filter(r=>r.packageSlug).length)'
```
[terukur 2026-10-06: n=249, withPackageSlug=169, jadi 80 belum teratribusi]. Angka "221 ulasan / 52 belum teratribusi" di `goals.json` sudah basi; angka terbaru 249 / 80 [terukur 2026-10-06]. `goals.json` sengaja tidak diubah, itu keputusan owner. Aturan atribusi ada di `docs/review-package-attribution.md`. Item ini tidak bisa ditutup tanpa menangkap paket saat ulasan dibuat.

`se-35-document` sudah punya keputusan (`se-35-document-not-chased`), tidak ada aksi.

### 2.4 E6: TETAP KE OWNER (keputusan bisnis dan fakta operasional)
```bash
# tur excluded masih di sitemap live? [terukur: 1]
curl -s https://javavolcano-touroperator.com/sitemap.xml | grep -o "tumpak-sewu-bromo-3d2n" | wc -l
grep -c "excluded_from_jvto_web_main_public_snapshot" 2-product-and-commercial-core/tour-products/tours__from-surabaya__tumpak-sewu-bromo-3d2n.product-contract.json   # [terukur: 3 baris]
# kapasitas kendaraan: sumber hub vs kontrak produk
grep -n "Hiace" 1-knowledge-and-evidence-core/tours/from-surabaya.source.json          # [terukur: baris 44, "MPV (1–3 guests) or Toyota Hiace (4–9 guests)"]
grep -l "Minibus for 4-11" 2-product-and-commercial-core/tour-products/*.product-contract.json | wc -l   # [terukur: 17]
```
Yang harus diputuskan owner: apakah tur itu tampil di sitemap, dan kapasitas mana yang benar (Hiace 4–9 atau Minibus 4–11).

## 3. jvto-web (W1, W2, W3): repo terpisah, sesi terpisah, belum dikerjakan
Jangan dicampur dengan sesi ekosistem. Branch `live`, commit ke `live` men-deploy produksi. Jangan deploy berdekatan dengan deploy ekosistem (satu VPS).
```bash
cd /d/jvto-web
git status --short | wc -l                    # W1 [terukur: 12]; isi: CLAUDE.md, STATUS.yaml, package.json, scripts/audit-duplicate-narrative.mjs, scripts/validate-geo-ci.mjs, entity/page.tsx, externalEntities.ts, scripts/audit-render-quality.mjs, scripts/lib/render-quality-checks.mjs, scripts/render-quality.denylist.json, scripts/render-quality.test.mjs, .claude/skills/lanjut-render-quality/
git fetch --all -q && git rev-list --left-right --count HEAD...origin/live   # W3 [terukur: 0 1; commit c0f58f06 dari bot, hanya public/ops/volcanic-status.json]
curl -s https://javavolcano-touroperator.com/policy | grep -o "Rendered from ecosystem content" | wc -l   # W2 [terukur: 2]
```
- **W1:** tooling `audit-render-quality` belum di-commit; `package.json` punya `audit:render-quality` dan `test:render-quality`, tapi `.github` belum merujuknya. Isi diff `CLAUDE.md`/`STATUS.yaml`/lainnya belum dibaca. Menaruh `.claude/skills/` di repo adalah keputusan kebijakan. Entri `all-inclusive-no-entry-prices-in-copy` dan `english-first-credential-names` di `state/goals.json` menulis "Enforced by jvto-web scripts/audit-render-quality.mjs", padahal skrip itu hanya ada lokal sampai di-commit.
- **W2:** `src/app/(website)/policy/page.tsx` merender `officialBody` (definisi baris 108, dipakai baris 216) dengan judul "Rendered from ecosystem content." (baris 230). Pilihan perbaikan ada di `docs/handoff-jvto-web-duplicate-render.md`, bagian 1; memilih salah satunya adalah keputusan owner.
- **W3:** `git pull --ff-only` aman secara teknis (commit bot tidak menyentuh file yang sedang diubah), tapi cek ulang `git status` dulu.

Handoff lain yang masih berlaku untuk jvto-web: `docs/handoff-jvto-web-duplicate-render.md` (item 2 dan 3 belum diukur ulang di live) dan `docs/handoff-jvto-web-answer-block.md` (Tahap 3 PDP dan Tahap 4 cakupan CI belum diperiksa).

## 4. Catatan di luar scope yang terlihat sesi ini (tidak diselidiki)
- Memory sesi lama menyebut "Batch 2 jvto-web mirrors pending" ([dugaan], belum diverifikasi).
- `4-operations-core/trip-readiness/readiness-signals.json` belum terbukti satu-satunya tempat framing konduksional Ijen yang sah (0 hit "access rules" di sana).
- Commit yang hanya mengubah `state/goals.json` tetap memicu deploy [terukur: deploy `37450625172` untuk `0408f6d0`]. Apakah itu mode fast atau full tidak diperiksa. Hal yang sama kemungkinan berlaku untuk file baru di `state/` ini.
