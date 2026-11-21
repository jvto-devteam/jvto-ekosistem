# web-authoring-drift-families: teks tampil dan komentar basi yang ditulis di jvto-web, bukan dari ekosistem

Status: SIAP
Ditemukan: 2026-11-21, sesi konteks dasar bagian 1 (peta keluarga halaman)
Repo: keduanya (ekosistem dulu menambah field, web pindah membaca)

## Bukti [terukur, diverifikasi pembantah; ada juga di origin/live pada baris yang sama]
Teks tampil yang diketik di web dan TIDAK dikecualikan `scripts/typed-text.allow.json`:
1. `src/app/(website)/blog/page.tsx:90-93`: keadaan kosong "New articles are on the way." / "Our team is preparing in-depth guides on Bromo, Ijen, and safe East Java travel..." (klaim prosa; G3 = tampilkan kosong).
2. `src/app/(website)/tours/from-bali/page.tsx:281` "Ferry crossing included." dan `tours/from-surabaya/page.tsx:280` "One licensed operator." (0 kemunculan di sumber tur).
3. `src/app/(website)/destinations/[slug]/page.tsx:344` "Travel Guide", `:352` "Related Destinations" (judul bagian); fallback judul memakai dua merek berbeda (`:113` "| JVTO Tours" vs `:269` "| Java Volcano Tour Operator").
Label `/entity` ("Founding deed", "Read the decree", "Referenced from") sudah dikecualikan di allowlist: bukan temuan.

Komentar/kontrak basi (tidak tampil, menyesatkan sesi berikutnya):
4. `src/lib/routes/publicRouteContract.ts:320-321` "231/231" -> kini 271/271 (tidak ada tes yang menegaskannya); `:150-151` "Ekosistem also holds no /entity source file at all" -> salah: `organization-identity/external-entities.json` memasok `answerFirst` dan `pageCopy` lewat `src/lib/ecosystemContent/externalEntities.ts`.
5. `src/lib/ecosystemContent/blog.ts:190-197` menyebut `dynamicParams=false`, `[slug]/page.tsx` memakai `true`; `src/lib/schemas/buildBlogSchemas.ts` menyebut `#article`/`#blogposting`, output memakai `#webpage`.
6. `src/app/(website)/destinations/[slug]/page.tsx:260` "schema_json already includes WebPage for ijen and bromo" -> tiap `schema_json` satu node (Volcano/Park/Beach).

Schema hub tur (teknis, kecil):
7. `tours/from-bali` dan `tours/from-surabaya`: BreadcrumbList Home > hub tanpa level `/tours` (rute `/tours/from-x`). `tours/page.tsx:80,84` mengetik domain `https://javavolcano-touroperator.com` alih-alih `url()`/`BASE_URL`. (Bentuk `@type` CollectionPage vs WebPage tetap DEFERRED per STATUS `T04_CONTRACT_GAPS_INDEX_PAGES`: butuh izin pemilik, jangan disentuh di sini.)

Teks schema diketik di web (dibaca AI, tidak tampil):
8. Beranda `src/app/(website)/page.tsx:127-145` node Service: `name` "Private Volcano Tour Operations (Mount Bromo & Mount Ijen)", `serviceType`, `areaServed` diketik; hanya `description` dari `schemaFacts`.
9. `src/lib/schemas/buildPolicySchemas.ts:28-47`: nama kebijakan di ItemList `/policy` diketik (sumbernya sudah ada: `meta.navLabel` tiap `policies/*.source.json`).
10. `src/lib/schemas/buildDestinationsSchemas.ts:120,122` "Jawa Timur" / "East Java, Indonesia" diketik.

Kode rapuh (tidak tampil):
11. `why-jvto/our-team/[slug]/page.tsx` `getCrewBio` mencocokkan bio hub dengan nama depan, bukan kode kru `people.json`; ganti nama = bio hilang diam-diam.

## Dampak ke pembaca atau AI
Butir 1-3: kalimat tampil yang tidak punya rumah di ekosistem, jadi tidak ikut aturan satu-fakta-satu-rumah, larangan kata, dan paritas live. Butir 4-6: sesi berikutnya salah paham arsitektur. Butir 7: jejak breadcrumb kurang satu level untuk mesin pencari.

## Perbaikan (siap tempel)
1. Ekosistem: tambah field baru (jangan ubah field live jadi token):
   - `blog/index.source.json` `content.payload.pageContent.emptyState` {heading, body} berisi teks yang sekarang live (kata pemilik dipertahankan).
   - `tours/from-bali.source.json` dan `tours/from-surabaya.source.json` `content.payload.pageContent` kunci baru untuk "Ferry crossing included." / "One licensed operator." (nama kunci mengikuti blok di sekitar baris itu).
   - `destinations/index.source.json` `pageContent.detailCopy` tambah `travelGuideHeading`, `relatedHeading`, dan satu `titleSuffix`.
   Lalu `npm run render:web-content && npm run render:llms`, `npm run check:single-home`, `npm run test:schema`. Push `main`, tunggu deploy + revalidasi.
   - `home/index.source.json` `pageContent.schemaFacts`: tambah `serviceName`, `serviceType`, `areaServed` (nilai = yang live sekarang).
   - Wilayah destinasi: tambah `region`/`country` di `destinations/index.source.json` `detailCopy` (atau `organization.json` bila sudah ada; cek dulu, satu rumah).
2. Web (setelah ekosistem live): baca field baru, hapus literal; bila field kosong tampilkan nothing (G3). Perbaiki komentar 4-6. Breadcrumb hub tambah item `/tours`; `tours/page.tsx` pakai `url()`. ItemList policy dari `navLabel` lewat `getPolicyNav`. `getCrewBio` cocokkan dengan kode kru.
3. Web: `npm run check:typed-text` (jumlah diketik turun), `npm run typecheck`, `npm run validate:public-routes`.

## Verifikasi
- `check:typed-text` sebelum vs sesudah: 5 literal di atas hilang dari daftar.
- Live: `/blog` (kosong tidak terjadi hari ini, uji lokal dengan daftar post kosong), `/tours/from-bali` memuat "Ferry crossing included." dari ekosistem, `/destinations/mount-bromo` judul bagian sama seperti sebelum.
- Kontrol: `/tours` dan `/destinations` tidak berubah teks.

## Undo
`git revert` di masing-masing repo (web dulu, lalu ekosistem).

## Gerbang
Dua push: ekosistem `main` dulu, tunggu deploy sukses; lalu web `live`. Cabang web `feat/nav-followups` (1 commit belum di-push) dan cabang `design/skin-v2` menyentuh berkas menu/tur (W0 handoff open-items): rebase/gabung dulu.
