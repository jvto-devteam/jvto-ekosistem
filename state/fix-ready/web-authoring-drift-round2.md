# web-authoring-drift-round2: teks/schema yang masih diketik di jvto-web (di luar 11 butir ronde 1)

Status: SIAP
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
