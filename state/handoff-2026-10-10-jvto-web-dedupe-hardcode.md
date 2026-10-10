# Handoff untuk sesi jvto-web: hentikan pengulangan dan hardcode di dua titik kendali

Dibuat 2026-10-10 dari sesi ekosistem. Jalankan di `D:\jvto-web` (Git Bash). Dokumen pasangan untuk sesi ekosistem: `state/handoff-2026-10-10-ekosistem-originals-cleanup.md`. Dua sesi itu tidak saling menunggu.

Label: [terukur] = dijalankan dan dilihat 2026-10-10; [terbaca] = dibaca dari kode; [estimasi] = perkiraan dari ukuran lain; [BELUM DIVERIFIKASI] = jangan dijadikan dasar tindakan sebelum diuji.

## 0. Aturan keras

1. **Satu perubahan = satu titik kendali.** Dokumen ini hanya memuat dua: komponen `TourDetail.tsx` (melayani 17 halaman produk) dan satu gerbang baru. Jangan memperbaiki per halaman, dan jangan menambah teks baru di kode web.
2. **Homepage tetap tanpa blok jawaban** (keputusan owner, `jvto-ekosistem/state/goals.json` entri `homepage-answer-block-restored`). Jangan sentuh `Home/Hero.tsx`.
3. Jangan mengubah teks di ekosistem dari sesi ini. Kalau butuh teks baru, tulis di bagian "Keputusan untuk owner", jangan dikarang.
4. Jangan menulis jalur, nama field, atau fungsi yang belum Anda lihat sendiri di sesi ini. Nomor baris di bawah bergeser: cari ulang dengan `git grep`.
5. Aturan `CLAUDE.md` jvto-web berlaku: satu push, periksa `git log --oneline origin/live..HEAD` dulu (commit tertahan ikut), jangan deploy berdekatan dengan deploy ekosistem, push hanya atas persetujuan owner di chat.
6. Di repo web ada `?? state/` yang belum dilacak sebelum sesi ini. Itu bukan milik Anda: jangan di-`add`, jangan dihapus. Gunakan `git add` dengan path eksplisit dan periksa `git diff --cached --numstat`.
7. Di Git Bash, argumen yang diawali `/` diubah menjadi jalur Windows. Awali perintah audit dengan `MSYS_NO_PATHCONV=1`.

## 1. Mengapa hanya dua titik (bukti)

Ukuran pada situs live 2026-10-10 [terukur]:

- Dari 3.129 blok teks panjang (≥60 karakter) di 63 halaman (tanpa 249 halaman ulasan dan profil kru), **2.949 (94%) ada di data ekosistem** dan 180 (6%) hanya ada di kode web. Enam kalimat saja menyumbang ±110 dari 180 blok itu.
- Audit `audit-render-quality` pada 54 rute memberi 151 temuan. Dari 118 temuan duplikasi, perkiraan pembagiannya [estimasi, dari nama kelas CSS]: 36 kembar responsif, 42 teks panjang tampil ganda (hampir semuanya halaman produk), 40 label pendek yang wajar.
- 89 dari 118 temuan duplikasi ada di `/tours/from-*/<slug>`: satu komponen untuk 17 halaman.

Satu sampel peramban (halaman produk `ijen-bromo-madakaripura-3d2n`, `innerText`, node yang benar-benar dirender) [terukur]:

| Teks | lebar 375 | lebar 1280 | HTML mentah |
|---|---|---|---|
| ringkasan hari 1 | 1 | 1 | 2 (kutipan italik desktop + pratinjau ponsel) |
| "Relax in a curated accommodation…" | 2 | 2 | 2 (satu per malam) |
| satu ulasan tamu | 1 | **2** | 2 |

Batas: sampel hanya satu halaman produk. Ambang 94% adalah batas atas, karena teks yang ada di ekosistem tetapi juga ditulis ulang sebagai `fallbackSeo` di web (ada di 23 file) ikut terhitung "dari ekosistem" (pola `fallbackSeo`/`FALLBACK_` ditemukan di 23 file web [terukur lewat `git grep`; isi tiap konstanta belum dibaca]). Cara menutupnya ada di bagian 6.

## 2. Persiapan dan baseline

```bash
cd /d/jvto-web
git fetch --all && git status -sb && git log --oneline origin/live..HEAD
# pull dulu bila tertinggal: git pull --ff-only

# Baseline duplikasi di halaman produk (simpan keluarannya)
MSYS_NO_PATHCONV=1 node scripts/audit-render-quality.mjs --prefix=/tours/from-surabaya,/tours/from-bali > /tmp/rq-tours-before.txt; tail -1 /tmp/rq-tours-before.txt
```

Nilai baseline 2026-10-10 [terukur]: `/tours/from-surabaya` 57 DUP-EXACT + 15 DUP-CONTAINED; `/tours/from-bali` 13 DUP-EXACT + 4 DUP-CONTAINED; total 89.

## 3. TITIK 1: `src/components/website/TourDetail.tsx`

Satu komponen, 17 halaman. Empat perubahan. Setiap perubahan menghapus atau menyatukan, tidak menambah teks.

### 3a. Ringkasan hari tercetak dua kali di HTML
- Tata letak desktop mencetak `{`"${day.summary}"`}` (kutipan italik, sekitar baris 957).
- Tata letak ponsel (`block lg:hidden`) mencetak `pkg.itineraryDays[0].summary` sebagai paragraf `line-clamp-3` (sekitar baris 1041), dengan lapisan gradasi pemudar di bawahnya (sekitar baris 1046).
- Di peramban hanya satu terlihat per lebar layar, tapi crawler dan AI membaca keduanya, dan audit menghitungnya sebagai duplikat.

Tindakan default: hapus paragraf ringkasan di pratinjau ponsel. Biarkan jam, judul aktivitas, dan tombol yang membuka modal itinerari (`setIsItineraryModalOpen`, sekitar baris 1048; baca labelnya sendiri). Hapus lapisan gradasi yang hanya menutupi paragraf itu.
**Keputusan desain milik owner:** bila owner ingin teaser tetap berisi teks, jangan mencetak ulang ringkasan hari; pakai sumber lain yang tidak muncul di timeline desktop. Jangan putuskan sendiri, tanyakan satu kali.

### 3b. Kalimat hotel ditulis di kode dan diulang per malam
`TourDetail.tsx` sekitar baris 1237: `Relax in a curated accommodation selected for comfort and proximity to nature.` di dalam `accommodationPlan.map` (satu per malam: 2 salinan di tur 3 hari, 5 di tur 6 hari). Kalimat itu **tidak ada di ekosistem** dan tidak berisi fakta.
Tindakan: hapus elemen `<p>` itu. Biarkan nama hotel, area, dan label "Night N" (semuanya dari `accommodationPlan` kontrak).

### 3c. Klaim kebugaran ditulis di kode
Sekitar baris 1488-1491: ternary `physicalDifficulty.toLowerCase() === "moderate" ? "Requires good physical condition. Expect hiking on uneven terrain for 2-4 hours, including steep sections." : "Suitable for most travelers…"`.
- Teks itu dipakai untuk 16 halaman dan tidak bersumber. Semua tur `moderate` mendapat kalimat yang sama, termasuk tur yang hanya ke Bromo atau Madakaripura [terbaca; kebenarannya untuk tiap rute BELUM DIVERIFIKASI].
Tindakan: tampilkan hanya nilai `pkg.physicalDifficulty` dari kontrak (data ekosistem) di kartu "Fitness level". Hapus kedua kalimat.
**Keputusan untuk owner (tidak diblokir):** apakah perlu kalimat deskriptif per tingkat kesulitan. Bila ya, itu ditulis sekali di ekosistem sebagai field kontrak, bukan di kode web. Jangan menambahkannya di sini.

### 3d. Ulasan tercetak dua kali di desktop
Halaman `tours/from-surabaya/[slug]/page.tsx` dan `tours/from-bali/[slug]/page.tsx` memuat `<TourDetail ... reviews={reviews}>` yang di dalamnya merender `<ReviewsClient reviews={reviews}>` (bagian "Why Travel With Us?", sekitar baris 1647-1651), lalu `<TourGuestReviews reviews={visibleTourReviews} …>` tepat sesudahnya.
`TourGuestReviews` adalah komponen server yang sengaja dibuat agar "setiap ulasan yang ada di JSON-LD juga terlihat" (guard G3/G4 di komentarnya). Karena itu **pertahankan `TourGuestReviews`**.
Tindakan: baca `ReviewsClient` dulu. Bila ia hanya mencetak badan ulasan yang sama, hapus pemanggilannya dari `TourDetail` (dan judul "Why Travel With Us?" bila jadi yatim). Bila ia menampilkan sesuatu yang tidak ada di `TourGuestReviews` (mis. ringkasan per platform), pertahankan bagian itu saja dan buang badan ulasannya.

### Bukti selesai Titik 1
```bash
cd /d/jvto-web
git grep -n -F "Relax in a curated accommodation" -- src          # harus kosong
git grep -n -F "Requires good physical condition" -- src          # harus kosong
MSYS_NO_PATHCONV=1 node scripts/audit-render-quality.mjs --prefix=/tours/from-surabaya,/tours/from-bali > /tmp/rq-tours-after.txt; tail -1 /tmp/rq-tours-after.txt
```
Target [estimasi]: nol `DUP-CONTAINED` ringkasan hari, dan DUP-EXACT turun dari 89 ke sekitar 18 (sisa label pendek yang wajar). Angka estimasi: bila hasilnya berbeda, laporkan angka sebenarnya, jangan dipaksakan.
Verifikasi di peramban sungguhan untuk dua halaman (satu tur Ijen, satu tur Bali) pada lebar 375 dan 1280 (peramban bawaan: `resize_window`, lalu `javascript_tool`):
```js
(() => { const rendered = (needle) => { let n = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode; if (!t.nodeValue.includes(needle)) continue; let hidden = !t.parentElement;
    for (let p = t.parentElement; p && !hidden; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.display === "none" || cs.visibility === "hidden") hidden = true; }
    if (!hidden) n++; } return n; };
  return { width: innerWidth, day1: rendered("<30 karakter pertama ringkasan hari 1>"), review: rendered("<30 karakter pertama satu ulasan>") }; })()
```
Hasil yang diharapkan: `day1` = 1 dan `review` = 1 di kedua lebar.

## 4. TITIK 2: gerbang "tidak ada hardcode" (`audit-provenance`)

Tujuan: membuat aturan "teks panjang di halaman harus berasal dari ekosistem" menjadi sesuatu yang **gagal bila dilanggar**, bukan kesan. Alat audit yang ada hanya melihat arah sebaliknya (`audit:ecosystem-visible-content`: teks ekosistem yang tidak dirender).

Prototipe yang sudah diuji ada di `D:\jvto-ekosistem\state\prototype-audit-provenance.mjs` (108 baris). Hasil uji prototipe terhadap situs live [terukur]:
- tanpa allowlist: 49 blok unik hanya-web, keluar kode 1.
- `--write-baseline` menulis 49 entri, lalu dijalankan ulang: `NEW=0`, keluar kode 0.

Langkah:
1. Salin prototipe ke `scripts/audit-provenance.mjs`. Tambahkan skrip npm `"audit:provenance": "node scripts/audit-provenance.mjs"`.
2. **Refaktor logika murni** ke `scripts/lib/render-quality-checks.mjs` sebagai `checkProvenance(blocks, corpus, allowKeys)` (mengembalikan blok baru dan entri allowlist yatim) dan ekspor `norm`. Tujuannya agar bisa diuji dengan fixture, sesuai aturan `scripts/render-quality.test.mjs`: tiap kelas cacat punya fixture yang HARUS ditandai dan fixture bersih yang TIDAK boleh ditandai. Tiga tes minimal, merah dulu lalu hijau: (a) blok panjang yang tidak ada di korpus ditandai; (b) blok yang ada di korpus lolos, termasuk bila hanya beda tanda baca, huruf besar, atau markdown; (c) blok yang ada di allowlist lolos, dan entri allowlist yang sudah tidak muncul dilaporkan sebagai yatim.
3. Jalankan `node scripts/audit-provenance.mjs --write-baseline`. Hasilnya `scripts/render-quality.provenance-allow.json`, 49 entri (jumlah bisa bergeser). **Tinjau tiap entri bersama owner**: isi `reason` yang bukan "TODO". Tiga golongan yang sudah diketahui [terukur]:
   - Chrome situs: `Footer.tsx` baris 70, `Operations led by a serving Tourist Police officer for maximum safety.` (muncul di 63 halaman); beserta label footer lain. Ini klaim keselamatan: tempat yang benar adalah ekosistem. Sementara boleh di allowlist dengan alasan itu.
   - Teks status gunung yang diisi data operasional (mis. "Mount Bromo at Waspada (Level II)…"): dihasilkan, bukan hardcode. Alasan: "digenerate dari status vulkanik".
   - Dua kalimat tagline di `DestinationDetailView.tsx` (sekitar baris 799 dan 823): `Midnight departure. Private vehicle…` dan `Cross-island private package…`, masing-masing di 5 halaman destinasi. Hardcode sungguhan: masukkan allowlist dengan alasan "hardcode, pindahkan ke ekosistem" sampai owner memutuskan.
4. Hubungkan ke alur kerja: tambahkan satu baris di bagian "Verification rules" `CLAUDE.md` jvto-web: "Sebelum push perubahan komponen: `npm run audit:provenance` harus keluar 0." Alasan jujurnya tertulis di skrip: gerbang ini butuh checkout ekosistem lokal, jadi ia gerbang operator seperti `verify:live`, **bukan** pekerjaan CI. `ci.yml` men-checkout jvto-web dan llm-wiki saja (bukan ekosistem), lalu menjalankan validate schema/routes, lint (non-blocking), dan cek drift bundel [terbaca]. Menjadikannya langkah CI berarti menambah checkout ekosistem di workflow: itu keputusan terpisah, bukan bagian dokumen ini.
5. Setelah Titik 1 dimerge, jalankan ulang `--write-baseline` **tanpa** mengubah alasan entri yang sudah ada dan periksa hasilnya: entri kalimat hotel dan kebugaran tidak boleh ada (kalimat itu sudah dihapus), dan allowlist tidak boleh bertambah.

Sifat gerbang: "ratchet". Ia tidak memaksa memperbaiki 49 entri hari ini; ia menolak entri **baru**. Perbaikan entri lama dikerjakan satu per satu hanya bila owner meminta.

## 5. Tutup pembukuan `STATUS.yaml`

Dua item di `STATUS.yaml` masih TODO padahal sudah diperbaiki di ekosistem. Verifikasi dulu di situs live, lalu tutup lewat alat bawaan repo:
```bash
curl -s https://javavolcano-touroperator.com/tours/from-surabaya | grep -o "<title>[^<]*</title>"   # harus memuat 13 Private Packages
npm run status:list | grep -i "TOURS_SURABAYA_PACKAGE_COUNT_STALE\|META_DESCRIPTION_LENGTH"
npm run status:set -- TOURS_SURABAYA_PACKAGE_COUNT_STALE DONE "ekosistem 0f7853cf: judul 13 Private Packages, tes package-count-titles"
npm run status:set -- META_DESCRIPTION_LENGTH DONE "ekosistem a113f546: 8 deskripsi dan 5 judul dipendekkan, tes meta-length"
```
Lalu tambahkan satu item baru untuk gerbang provenance sesuai format `STATUS.yaml`, status DONE setelah bagian 4 selesai.

## 6. Menutup batas pengukuran (disarankan, tidak memblokir)

Angka 94% adalah batas atas. Cara memastikan berapa teks yang benar-benar dibaca dari ekosistem: jalankan situs dengan akar ekosistem kosong atau menunjuk folder tanpa konten, lalu lihat halaman mana yang teksnya berubah atau kosong. Itu menampilkan semua `fallbackSeo` yang diam-diam menutupi lubang. Lakukan hanya bila owner ingin angka pasti; jangan menjadikannya syarat Titik 1 atau 2.

## 7. Urutan, commit, deploy

1. Titik 1 (bagian 3) lalu bukti. Commit: `fix(tour-detail): print each itinerary summary, hotel and review once; drop unsourced fitness copy`.
2. Titik 2 (bagian 4). Commit: `feat(audit): provenance gate for web-authored long text`.
3. Pembukuan (bagian 5). Commit terpisah kecil atau ikut commit 2.
4. Satu push, hanya setelah owner setuju. Sebelum push: `git fetch --all`, `gh run list` di kedua repo (tidak ada `in_progress`), `git log --oneline origin/live..HEAD`. Setelah deploy: `curl -sI https://javavolcano-touroperator.com`, lalu jalankan ulang `audit-render-quality --prefix=/tours/...` dan `audit:provenance` terhadap live, dan buka satu halaman produk di peramban pada dua lebar.
5. Jangan deploy ini berdekatan dengan deploy ekosistem.

## 8. Laporan akhir (format)

Baris pertama = hasil. Lalu: angka sebelum dan sesudah (audit duplikasi `/tours/*`, jumlah entri allowlist), apa yang diverifikasi di peramban pada 375 dan 1280, apa yang tidak, dan **satu** keputusan yang dibutuhkan (kandidat: desain teaser ponsel di 3a, atau apakah ada kalimat kebugaran di 3c).

## 9. Di luar cakupan (jangan dikerjakan)

- Mengubah teks `answerFirst` atau teks halaman mana pun di ekosistem.
- 249 halaman ulasan, profil kru, homepage.
- Menyentuh ±300 salinan `*.schema-output.json` yang tertinggal di git: tidak berdampak live.
- Menambah blok jawaban di halaman mana pun.
