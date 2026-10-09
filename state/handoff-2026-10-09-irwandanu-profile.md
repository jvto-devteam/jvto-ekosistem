# Handoff 2026-10-09 — profil dr. Ahmad Irwandanu: sisa pekerjaan (sesi ekosistem)

> Status berkas ini: C0–C7 SELESAI dan di-commit LOKAL di `main` (belum di-push; push = deploy penuh, menunggu kata pemilik = C8). Sebelum push: `git fetch`, `gh run list` kedua repo, `git log origin/main..main` harus tepat 1 commit ini. Pakai `git add <path eksplisit>` — jangan `git add -u/-A`.
> Protokol kerja: memori `feedback-working-protocol-purpose-evidence-scope`. Ini **Bagian C** dari rencana
> `C:\Users\JAVA VOLCANO\.claude\plans\1-adalah-benar-itu-parsed-seahorse.md`. Bagian B (jvto-web) dijalankan SEBELUM ini.

## 1. Sudah selesai (jangan diulang)
- Foto `ijen-screening-hotel-03..06` live (jvto-web `5527e063`); profil `medicalPartner` di `people-and-crew/people.json` jadi satu rekaman
  lengkap (alias, lokasi Baratha Hotel, `evidence.assetSlugs`, `registryCheck` SatuSehat, STR credential, `openItems`); 8 kalimat publik
  ditulis ulang agar tiap fakta menyebut sumbernya; tes penjaga `scripts/test/person-profile-assets.test.mjs` di rantai `test:schema`.
  Semua di commit ekosistem `3b682b91` (deploy + revalidate sukses). Usulan redaksi: `state/proposal-2026-10-06-registry-wording.md`.
- Fakta registri (dibaca mentah 2026-10-06): STR "Tervalidasi"; periode SKP 2021-01-14..2026-01-13 **bukan** masa berlaku STR; hanya SIP 2025
  (RS Bhayangkara) terdaftar; tanggal STR 2031-01-06 berasal dari dokumen SIP.

## 2. Keadaan terukur 2026-10-09 (ukur ulang di C0)
- ekosistem `main` = `23ea0f6c`, bersih, sinkron; deploy terakhir sukses.
- jvto-web `origin/live` = `27444d03` (sudah ter-deploy). Lokal jvto-web maju 1 commit `06eb6882` (hanya `STATUS.yaml`, sesi lain) — belum di-push
  saat berkas ini ditulis. **Koreksi:** audit awal hari ini salah menyebut `27444d03` sebagai yang belum di-push.
- 4 foto live HTTP 200, byte 396750/412407/315516/373478; `person-profile-assets.test.mjs`: 8 hash cocok.
- `goals.json` (dibaca 2026-10-09): tidak ada keputusan yang menutup butir di bawah. SIP tayang penuh = keputusan `sip-document-redaction-deferred`
  (jangan diangkat ulang); backlog `sip-document-personal-data` tetap "open, sengaja tidak dieksekusi".

## 3. Temuan yang dikerjakan di sesi ini: kunci tak cocok di halaman legal **[terukur, dua putaran]**
- Putaran 1 (output): `5-experience-engine/public-website/pages/verify-jvto__legal.website-output.json` → `page.content.payload.pageContent` punya
  `medicalIntro` dan `forensicIntro`, TIDAK punya `medicalIntroBefore/After` maupun `forensicIntroBefore/After`.
- Putaran 2 (kode, kedua repo): jvto-web `src/app/(website)/verify-jvto/legal/page.tsx` baris 212-216 membaca `pc.medicalIntroBefore/After` dan
  `pc.forensicIntroBefore/After` (`?? FALLBACK.*`, konstanta di baris 139-150). `git grep "medicalIntro\b"` di `src`/`scripts` = 0 pembaca kunci polos.
  Sumber kunci polos: hanya `credentials-and-public-evidence/verify-jvto-pages/legal.source.json` (~baris 258). `legal.json` tidak memuatnya.
- Kelas pola `pc.*Before/*After` di jvto-web: halaman legal dan `isic/student-package`. Yang kedua **cocok** (ekosistem mengeluarkan `whatIs*Before/Strong/After`).
- Akibat: dua paragraf (medical, forensic) SELALU memakai cadangan jvto-web; edit di ekosistem tak pernah sampai layar. Hari ini teksnya identik → pengunjung
  tak melihat selisih. Klaim registri: tidak terdampak (halaman legal tak memuat "2031"/"shown as validated").
- Kalimat baris 3 usulan redaksi ("STR … shown as validated on the national health registry") hidup di `sections[4].blocks[0].body_md` — field yang tidak dirender halaman ini.

## 4. Baseline PRODUKSI "sebelum" (diukur 2026-10-09, aturan jvto-web #9 — simpan sebelum merge)
`/verify-jvto/legal` HTTP 200, 226473 B. Teks tampak (script/style dibuang, spasi dinormalkan), dari penanda awal sampai penanda akhir:
| Bagian | Panjang | sha256 |
|---|---|---|
| medical (…"Because a health certificate is mandatory" … "individually auditable.") | 272 | `9edab284c8969b1c23bd0ad80ae75f4e342c778985feeaa821e8705afd4df1f8` |
| forensic (…"The source document for each credential" … "without us having to release the original.") | 386 | `725102f256f2fa360609b281143031ff72ad968e05ab7d317e1ca045f8ee02a8` |
Kontrol `/verify-jvto/police-safety`: HTTP 200, 205063 B, teks tampak 9881 karakter, `<title>` = `Police &amp; Safety — Tourist Police Authority | JVTO`.
Cara mengukur ulang (Python; `curl -s URL -o x.html` dulu):
```python
import re,html,hashlib
s=open('x.html',encoding='utf8',errors='ignore').read()
s=re.sub(r'<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>','',s,flags=re.I)
t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def span(a,b):
    i=t.find(a); j=t.find(b,i); return t[i:j+len(b)]
for a,b in [('Because a health certificate is mandatory','individually auditable.'),
            ('The source document for each credential','without us having to release the original.')]:
    x=span(a,b); print(len(x), hashlib.sha256(x.encode()).hexdigest())
```
Tujuan perbaikan: setelah C8 angka ini **harus sama persis** (teks tak berubah; yang berubah hanya sumbernya).

## 5. Hash baru dari sesi jvto-web (diisi sesi B bila foto di-blur)
(belum ada) — format: `slug | sha256 (huruf kecil) | size_bytes | tanggal`. Bila kosong, lewati C1.

## 6. Rencana sesi ekosistem (Bagian C) — kerjakan berurutan
Tempat kerja: `D:\jvto-ekosistem`. Mulai dengan prompt: "Baca state/handoff-2026-10-09-irwandanu-profile.md dan memori feedback-working-protocol-purpose-evidence-scope; jalankan Bagian C mulai C0."
| # | Langkah | Scope / bukti |
|---|---|---|
| C0 | Baca handoff terbaru + `state/goals.json` decisions (butir bisa ditutup sesi lain); `git fetch --all`; `gh run list` KEDUA repo (tak ada `in_progress`); ukur ulang baseline §4 dan bandingkan. | coret butir yang sudah tertutup |
| C1 | **Hanya bila §5 terisi:** perbarui `sha256`, `size_bytes`, `size_mb`, `last_verified_iso` slug terkait di `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json`. **Ukur ulang dari file di `D:\jvto-web\public\screening\` sebelum percaya.** Jalankan `node scripts/test/person-profile-assets.test.mjs` dan `node scripts/verify-evidence-hashes.mjs` (cek saja). | jangan ubah slug/nama file; 0 mismatch |
| C2 | **Tes merah dulu:** `scripts/test/legal-page-content-keys.test.mjs` — `pageContent` legal wajib punya 4 kunci pecahan dan TIDAK punya `medicalIntro`/`forensicIntro` polos; assert `Before + "surat sehat" + After` = teks `medicalIntro` lama. Jalankan: harus GAGAL. Tambah **manual** ke rantai `test:schema` di `package.json`. | gaya tes repo (`node:assert/strict`, blok `{}`, baris `all assertions passed`) |
| C3 | **Pecah kunci** di `verify-jvto-pages/legal.source.json` (~baris 258), teks identik, hanya dipotong, samakan dengan `FALLBACK` jvto-web `page.tsx:139-150`: `medicalIntroBefore` "…The doctor behind every " (spasi akhir tetap), `medicalIntroAfter` " is individually auditable.", `forensicIntroBefore` "…hash in ", `forensicIntroAfter` " on our website. A SHA-256 hash …". Tes C2 → hijau; grep kunci polos = 0. | jangan sentuh `sections[]`, wording, output render |
| C4 | Perbaiki komentar tes `scripts/test/person-profile-assets.test.mjs`: "withheld asset … third party's personal data" → "`is_show:false` = tidak masuk galeri; file tetap tayang (keputusan `sip-document-redaction-deferred`)"; ubah pesan assert yang memakai "withheld". Logika assert tak berubah. | tes tetap hijau |
| C5 | `npm run render:web-content` lalu `npm run render:llms`. Simpan hanya file dengan baris berubah selain `generated_at` (harapan: `5-experience-engine/public-website/pages/verify-jvto__legal.website-output.json`); kembalikan sisanya dengan daftar file eksplisit. | jangan commit render timestamp-saja |
| C6 | `npm run test:review-schema && npm run test:schema`; `npm run validate:schema`; jumlah rute CMS tak berubah. | semua hijau |
| C7 | Rapikan berkas ini jadi final (hasil C0–C6 + angka); perbarui `goals.json` bila ada butir ditutup. | `git add` path eksplisit |
| C8 | **Gerbang:** `--numstat`; minta kata pemilik; `git fetch` + `gh run list` kedua repo; push `main` SATU commit; tunggu deploy + langkah *Revalidate*. Mode full deploy wajar (`package.json` berubah). | satu deploy |
| C9 | Live: dua hash §4 **identik**; kontrol police-safety tak berubah; `/health` 200; output ekosistem punya 4 kunci pecahan + 0 polos. Status "edit sampai layar" tetap `IN_PROGRESS` sampai pembeda terukur (build lokal jvto-web per resep `CLAUDE.md` jvto-web; mahal, hanya bila pemilik minta). | angka + tanggal |
| C10 | Tutup: memori; catat bahwa item jvto-web `LEGAL_PAGE_KEY_MISMATCH` → DONE menumpang pada push jvto-web berikutnya (tanpa deploy sendiri). | — |
Undo: `git revert <commit>` + render ulang. Jangan deploy ekosistem berdekatan dengan jvto-web (satu VPS; `concurrency` tak lintas repo).

## 7. Butir menunggu dokumen pemilik (bukan kode; jangan ditebak)
1. Tanggal berakhir SIP 2026 (`503.446/664/DRU/4/430.9.13/2026`): dokumen tak mencantumkan; SatuSehat tak mendaftarkan SIP ini. `FLAG ONLY`.
2. Penerbit dan PDF SIP 2025 (`503.446/658-1268/…/2025`): registri tak menyebut penerbit. `BLOCKED BY MISSING SOURCE`.
3. Salinan SOP IHS-SOP-001 bertanda tangan dokter (`ijen-screening-sop.json` `approval.signed_document: null`). `BLOCKED BY MISSING SOURCE`.
Semuanya tercatat di `people.json` → `medicalPartner.openItems`.

## 8. Sesi berikutnya setelah ini: Mr. Sam (Agung Sambuko) — SESI TERPISAH
**Resep lengkap + angka ukur + protokol bukti dampak AI: skill `profil-tim-bukti` (`~/.claude/skills/profil-tim-bukti/SKILL.md`). Baca itu dulu.** Baseline celah 2026-10-09: Mr. Sam 16 kunci / 0 slug aset vs dr. Irwandanu 20 kunci / 8 slug.
Perintah awal: `node -e "const p=require('./1-knowledge-and-evidence-core/people-and-crew/people.json').leadership[0];console.log(Object.keys(p))"`;
cari aset: `git grep -n "founder\|SPRIN\|agung" -- 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-ssot.json | head`;
baca daftar field pola di komentar kepala `scripts/test/person-profile-assets.test.mjs`. Pola: `alternateNames`, `namingRule` (sudah ada), `evidence.assetSlugs`,
`openItems` (bukti dibaca langsung dari sumber, bukan dari `people.json`), `claimBoundary`. Jangan memasukkan tanggal lahir/alamat rumah. Cek dulu `goals.json`.

## 9. Kekeliruan hari ini yang sudah dikoreksi (agar tak terulang)
- Label "BLOCKED BY MISSING SOURCE" ditulis dari `people.json` saja; sesudah membaca PDF SIP + halaman SatuSehat satu jadi "tidak dinyatakan".
- Ringkasan WebFetch menyebut periode SKP sebagai masa berlaku STR; benar hanya dari teks mentah.
- Komentar tes penjaga menyebut aset `is_show:false` "withheld" — salah (PDF live HTTP 200; keputusan: tayang penuh). Diperbaiki di C4.
- Laporan audit menyebut `27444d03` belum di-push; yang belum di-push `06eb6882`.

## Hasil sesi jvto-web 2026-10-09 (B0-B6)
- Keputusan pemilik: rombongan di hotel-03/04 dan kepala latar hotel-05 DIKONFIRMASI setuju, TANPA blur tambahan. Foto tidak diubah; hash/bytes = manifest commit 5527e063 (03 BEDF0ECD... 396750, 04 24C77D1A... 412407, 05 758559B6... 315516, 06 5B3D5A8A... 373478).
- Push live a2893fce (memuat 06eb6882), deploy 37919001075 sukses. Live: 4 foto 200 + hash cocok, kontrol hotel-01.jpeg 200 212986 tak berubah, / dan /verify-jvto/legal 200.
- STATUS.yaml jvto-web: SCREENING_PHOTOS_03_06_LIVE=DONE, LEGAL_PAGE_KEY_MISMATCH=IN_PROGRESS (perbaikan key di ekosistem: medicalIntro/forensicIntro vs medicalIntroBefore/After + forensicIntroBefore/After di legal/page.tsx ~212-216).
- Tidak ada push ekosistem dari sesi jvto-web. Sesi ekosistem (Bagian C) boleh jalan; deploy jvto-web sudah selesai.

## Hasil sesi ekosistem 2026-10-09 (C0–C7) — menunggu gerbang C8
- C0 [terukur]: ekosistem `main`=`23ea0f6c` sinkron; jvto-web `live`=`a2893fce`; `gh run list` kedua repo: 0 `in_progress`. Baseline §4 diukur ulang: medical 272 / `9edab284…df1f8`, forensic 386 / `725102f2…2a8` = identik. `goals.json`: tidak ada keputusan yang menutup butir ini.
- C1: dilewati (§5 kosong; foto tidak diubah).
- C2: `scripts/test/legal-page-content-keys.test.mjs` ditulis, GAGAL dulu (`medicalIntroBefore missing`), lalu hijau; ditambahkan ke rantai `test:schema` (setelah `person-profile-assets`).
- C3: `legal.source.json`: `medicalIntro`→`medicalIntroBefore`+`After`, `forensicIntro`→`forensicIntroBefore`+`After`; teks identik (tes menyambung ulang dengan "surat sehat" / "public/llms.txt"). `git grep` kunci polos = 0.
- C4: komentar/pesan "withheld" di `person-profile-assets.test.mjs` diganti; logika assert tak berubah.
- C5: render dijalankan; disimpan hanya `verify-jvto__legal.website-output.json` (4 kunci pecahan, 0 polos). Sisanya dikembalikan per daftar eksplisit.
- C6: `test:review-schema` exit 0, `test:schema` exit 0, `validate:schema` 319 rute 0 pelanggaran.
- File yang akan di-commit (satu commit): `legal.source.json`, `verify-jvto__legal.website-output.json`, `package.json`, `scripts/test/person-profile-assets.test.mjs`, `scripts/test/legal-page-content-keys.test.mjs`, berkas handoff ini.

### Temuan baru di luar scope C (jangan dikerjakan di commit ini) [terukur, satu putaran]
Render ulang di `main` bersih menghasilkan perubahan ISI (bukan hanya `generated_at`) di 17 `5-experience-engine/json-ld/pages/tours__*.schema-output.json`: output ter-commit belum memuat `review[]`/`aggregateRating` + referensi `reviews.json` yang kini dihasilkan sumbernya (contoh `tours__from-surabaya__ijen-2d1n`: +`#review-91`, ratingValue 5, reviewCount 1). Terakhir disentuh `b6d0b5b4` (booking-sync). **Sudah diverifikasi, JANGAN dikejar lagi:** live 17/17 HTTP 200 dan memuat `aggregateRating`; jumlah ID review live = render dari sumber di 6 halaman yang dibandingkan (4/16/20/20/1/0). Git tertinggal dari live (0 `aggregateRating` ter-commit), live benar. Dugaan penyebab: CI me-render sebelum rsync (belum dibaca di `deploy-vps.yml`). Tidak ada yang perlu di-commit; `git diff` pasca-render akan ramai di 17 file ini, itu normal.

## C8–C10 selesai (2026-10-09) [terukur]
- Push `23ea0f6c..8611682a` ke `main`; deploy 37920678345 sukses (mode full; Classify, Deploy full, Wait content API, Revalidate semua success).
- Live: `/verify-jvto/legal` 200; teks medical 272 / `9edab284…df1f8` dan forensic 386 / `725102f2…2a8` IDENTIK dengan baseline. Kontrol `/verify-jvto/police-safety` 200, 205063 B, teks 9881, title tak berubah. `/health` 200. API ekosistem `/api/website/page` legal memuat 4 kunci pecahan, 0 polos.
- Status `LEGAL_PAGE_KEY_MISMATCH` di jvto-web `STATUS.yaml` tetap `IN_PROGRESS` sampai ada pembeda terukur di layar (build lokal jvto-web, mahal; hanya bila pemilik minta). Pindah ke DONE dengan menumpang push jvto-web berikutnya, tanpa deploy sendiri.
- Berkas ini sendiri berubah setelah push: commit catatan ini belum di-push; ikut deploy berikutnya.
- Berikutnya: profil Mr. Sam (§8) di sesi terpisah; 3 butir dokumen pemilik (§7).
