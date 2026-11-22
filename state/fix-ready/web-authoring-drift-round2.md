# web-authoring-drift-round2: teks/schema yang masih diketik di jvto-web (di luar 11 butir ronde 1)

Status: SELESAI 2026-11-22, LIVE (ekosistem d8c0696a, web 96fb7465; smoke live 9/9, lihat handoff-2026-11-22-web-authoring-drift-round2.md)

## Hasil 2026-11-22 [terukur]
- Keputusan sufiks diputuskan dari ukuran, bukan ditanya: 25 halaman ber-sufiks "| JVTO", 0 halaman "| Java Volcano Tour Operator".
  Satu-satunya judul live yang memakai nama panjang (/entity) dipertahankan apa adanya lewat `external-entities.json pageCopy.browserTitle`
  (kata pemilik yang tayang tidak dilemahkan). Fallback judul blog tidak pernah tayang (3/3 post punya `seo_title`) -> `fm.seo_title ?? fm.title`.
- Ekosistem, field BARU: `organization.json regionLabel`, `external-entities.json pageCopy.browserTitle`,
  `tours/from-bali|from-surabaya pageContent.packagesHeadingLead` (token {PACKAGE_COUNT_*}). Render: 2 output berubah isi, sisanya timestamp.
  `check:single-home` 0 baru; `test:schema`, `test:review-schema`, `validate:schema` 0. `/api/file` live 200 untuk organization.json, external-entities.json, people.json.
- Web: alamat klinik + nama dokter dari `people.json medicalPartner` (rumah yang sudah ada, tanpa field baru); schema hub /destinations dari
  meta + `detailCopy.place`; 3 array fallback diketik di WhyJvtoInteractive (termasuk 5 kutipan tamu) dihapus -> panel kosong = tidak dirender;
  fallback "Proof" di why-jvto/page.tsx dihapus (temuan review); footer dari `legalName`/`foundingDate`/`regionLabel`; API product provider dari
  organization.json; indexnow `url()`; h2 hub dari `packagesHeadingLead`, tanpa lead = tanpa h2.
- Satu perubahan tampil: footer "PT. Java Volcano Rendezvous" -> "PT Java Volcano Rendezvous" (= `legalName` tercatat pemilik).
  Lainnya identik dengan live: judul /entity, h2 hub ("4 Private Tours from Bali." / "13 ... Surabaya."), /why-jvto (hitungan teks sama).
  Schema /destinations CollectionPage name/description kini = browserTitle/description sumber (sebelumnya kalimat web).
- Penjaga baru `scripts/web-authoring-drift.test.ts` (30 literal ronde 1+2 + tes crew code), didaftarkan di `test:guards` (job CI `guards`):
  merah di salinan HEAD (20 literal ronde 2 ditemukan), hijau sekarang.
- `tsc` 0, `test:guards` lulus, `validate:public-routes` 345/0, `next build` lokal lulus (`JVTO_EKOSYSTEM_CONTENT_BASE_URL=` kosong).
- Review adversarial (3 lensa + verifikasi): 1 defek nyata (fallback "Proof") -> diperbaiki; 1 celah penjaga -> ditambal.
- Sisa yang ditemukan (kelas sama, keluarga lain): `state/fix-ready/web-authoring-drift-round3.md`.
Ditemukan: 2026-11-22, sesi eksekusi `web-authoring-drift-families` (sapuan `git grep -F` pola yang sama ke seluruh `src`)
Repo: keduanya (ekosistem menambah field baru dulu, web pindah membaca)

## Bukti [terukur, `git grep -n -F` di D:/jvto-web working tree 2026-11-22]
1. Sufiks judul diketik: `src/app/(website)/blog/[slug]/page.tsx:57,117` `` `${fm.title} | Java Volcano Tour Operator` ``;
   `src/app/(website)/entity/page.tsx:41` `` `${title} | Java Volcano Tour Operator` ``. Ronde 1 memberi destinasi `detailCopy.titleSuffix: "| JVTO"`
   (sama dengan semua meta_title_override destinasi). Merek sufiks belum satu.
2. `src/lib/schemas/entityGraph.ts:372-373` alamat klinik `addressLocality: 'Bondowoso', addressRegion: 'Jawa Timur'` diketik
   (organization.json `address` punya nilai yang sama; klinik = medicalPartner di people.json: cek field alamatnya dulu, satu rumah).
3. `src/lib/seo/jsonld/builders.ts:582-595` ItemList "East Java Destinations" + deskripsi + Place `#east-java` name "East Java, Indonesia" diketik;
   komentar di situ bilang tiap attraction `containedInPlace` menunjuk `#east-java`, padahal `buildTouristAttractionSchema` memakai node inline
   (sebelum dan sesudah ronde 1). Pilihan: TouristAttraction `containedInPlace: {"@id": "#east-java"}` dan nama Place dari
   `destinations detailCopy.place.containedInPlaceName` (sudah ada sejak ronde 1).
4. `src/components/website/WhyJvtoInteractive.tsx:18` kartu berisi kalimat tampil (dipakai `why-jvto/page.tsx`): cek apakah teksnya ada di
   `why-jvto/index.source.json`; bila tidak, pindah ke sumber.
5. `src/components/website/Footer.tsx:167` baris hak cipta "PT. Java Volcano Rendezvous | East Java, Indonesia" diketik.
6. `src/app/(api)/api/product/[slug]/route.ts:102` `headOffice: "Bondowoso, East Java, Indonesia"` (API, bukan halaman) dan
   `src/app/(api)/api/indexnow/route.ts:29` URL domain diketik (teknis, `url()`).

7. `src/app/(website)/tours/from-bali/page.tsx` ~284 dan `from-surabaya/page.tsx` ~283: kalimat depan h2 paket
   `{n} Private Tours from Bali.` / `...from Surabaya.` masih diketik (ronde 1 hanya memindah `<em>`). Usul field
   `pageContent.packagesHeadingLead` dengan token `{PACKAGE_COUNT_BALI}`/`{PACKAGE_COUNT_SURABAYA}` yang sudah di-resolve `resolveHubText`.

## Perbaikan (siap jalan)
- Ekosistem: tambah field baru (jangan ubah field live jadi token): sufiks judul tunggal (usul: `organization.json` `titleSuffix`
  atau per sumber), alamat klinik di rumah yang sudah ada, nama kartu WhyJvto bila belum ada. Lalu
  `npm run render:web-content && npm run render:llms`, `npm run check:single-home`, `npm run test:schema`.
- Web: baca field, hapus literal, kosong = tidak tampil. Ganti URL ketik dengan `url()`.
- Verifikasi: `git grep -F` tiap pola = 0, `npx tsc --noEmit`, `npm run validate:public-routes`, `npm run test:guards`,
  build dengan `JVTO_EKOSYSTEM_CONTENT_BASE_URL=` (kosong) supaya membaca ekosistem lokal (`.env.local` menunjuk ekosistem LIVE).

## Gerbang
Satu keputusan merek sufiks judul ("| JVTO" vs "| Java Volcano Tour Operator") bila tidak ada preseden di goals.json/decision-log; cari dulu.
Dua push (ekosistem dulu) = persetujuan pemilik.
