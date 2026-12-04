# Fix siap jalan: /destinations menampilkan FAQ tetapi tanpa FAQPage JSON-LD (repo jvto-web)

Ditemukan 2026-12-04 oleh audit paritas live (345 rute, dibandingkan dengan `schema-output.json_ld`).

- Ekosistem: `5-experience-engine/json-ld/pages/destinations.schema-output.json` memuat node `FAQPage` `/destinations#faq` (3 Q&A).
- Live: FAQ tampil di halaman, tetapi graf JSON-LD tidak memuat `FAQPage` (hanya Organization, WebSite, CollectionPage, Place, BreadcrumbList).
- Penyebab: `jvto-web/src/app/(website)/destinations/page.tsx` baris ~94 merakit graf dari `orgNode, siteNode, ...collectionNodes, breadcrumb`.
  Komentar di baris ~99 mengatakan FAQPage "already in the artifact", tetapi node itu tidak pernah ikut disalin.
- Perbaikan: ambil node dengan `@id` berakhiran `#faq` dari artefak ekosistem (`ecosystemPage`/`getEcosystemWebPageLayer`) dan tambahkan ke `@graph`.
- Verifikasi: `curl -s https://javavolcano-touroperator.com/destinations | grep -c FAQPage` >= 1; jalankan ulang audit paritas graf.
- Urungkan: revert commit di jvto-web. Gerbang pemilik: push/deploy `live` tetap butuh persetujuan.
