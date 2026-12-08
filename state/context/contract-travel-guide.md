# Kontrak keluarga: Travel Guide

Status: DIKUNCI 2026-11-25 (pemilik: "Ya, kunci" untuk bagian 0, 1, 2, 4). Bagian 3, 5, 6, 7 = fakta terukur (sumber: `state/context/families.md` bagian travel-guide, 12 `*.source.json`).
Rute: `/travel-guide` (hub) + 11 panduan. Satu panduan = satu pertanyaan tamu (`meta.scope.answers`), topik lain dirujuk ke rumahnya (`meta.scope.notHere`).

## 0. Tempat dalam situs
Situs menjual tur privat gunung api yang aman dan bisa dibuktikan. Beranda menjual kepercayaan, `/tours` menjual paket, `/verify-jvto` membuktikan klaim. **Travel Guide mengurangi ragu sebelum memesan**: menjawab aturan, kondisi dan persiapan dengan fakta yang bisa dicek, lalu mengarahkan ke tur. Bukan halaman jualan, bukan halaman bukti.

## 1. Tujuan untuk pembaca
Tamu yang sedang merencanakan Bromo/Ijen/Tumpak Sewu mendapat jawaban pasti untuk satu pertanyaan per halaman: aturan wajib (surat sehat Ijen, Rijik, pengawalan), kondisi (musim, cuaca, penutupan), persiapan (barang, kebugaran, hari tur), dan cara memesan. Setelah membaca ia tahu apa yang harus dilakukan dan tahu JVTO sudah mengurus bagiannya.

## 2. Tujuan untuk AI dan E-E-A-T
- **Fakta yang harus bisa dikutip** (kalimat pertama tiap halaman = `answerFirst`): surat sehat Ijen wajib untuk SETIAP tamu (SE.35/K2/BIDTEK.1/KSA/1/2024), dicek di hotel malam sebelumnya oleh dokter bernama; Ijen tutup Jumat pertama tiap bulan (Rijik, sejak Maret 2019); pengawalan polisi untuk grup sekitar 18+; DP 20%, aturan pelunasan, Lifetime Package Credit; ketinggian dan waktu (Penanjakan 2.770 m, rim Ijen 2.386 m, Bromo 2.329 m).
- **Bukti di samping fakta:** dokumen SE.35 (status `media_sourced`, slot URL terbuka), SIP dokter, SPRIN/4954/XI/2020 dan SPRIN/70/II/HUK.6.6./2024, kebijakan booking (`/policy/*`).
- **Entity tersambung:** Organization JVTO, Person pendiri (Tourist Police) dan dokter (`@id` dari `/why-jvto/our-team`), BBKSDA Jawa Timur, TN Bromo Tengger Semeru, destinasi (`/destinations/*`), kebijakan (`/policy/*`).

## 3. Pembagian dua repo
- **Ekosistem menulis semua yang tampil**: `1-knowledge-and-evidence-core/travel-guide/*.source.json` (title, description, answerFirst, sections, faq, `navLabel`/`navOrder` = satu-satunya nama halaman, `scope`). Renderer: `scripts/render-web-content-sources.mjs`.
- **Web hanya menampilkan**: `EcosystemTravelGuidePage.tsx`, `travelGuideNav.ts` (halaman tanpa label tidak tampil di menu), `website.ts`. Daftar rute diketik sengaja di `publicRouteContract.ts` sebagai pembanding. Web tidak boleh mengetik nama halaman atau kalimat.

## 4. Struktur dan desain
Hub: kalimat jawaban -> kelompok (Sebelum memesan / Kesehatan & keselamatan / Kondisi & akses / Persiapan) -> "bila dua dokumen berbeda" -> FAQ. Panduan: kalimat jawaban -> bagian isi -> FAQ halaman itu -> rujukan "bukan di sini" ke rumah topik lain -> destinasi terkait -> ajakan ke tur. Satu topik satu rumah: harga dan isi paket di `/tours`, bukti di `/verify-jvto`, aturan mengikat di `/policy`.

## 5. Schema wajib
Ekosistem membangun: WebPage + Organization di setiap halaman, ItemList di hub, FAQPage `#faq` di halaman yang punya FAQ, ekstra E-E-A-T (`build-article-eeat-schema.mjs`) dan ekstra Ijen (`buildGuideWebPageExtras`). Web hanya menambah BreadcrumbList; FAQPage web dibuang otomatis bila graph ekosistem ada (`PageJsonLdCombined.tsx` SINGLETON_TYPES, live diukur 1 FAQPage).

## 6. Keputusan pemilik yang berlaku (`state/goals.json`)
`travel-guide-pilot-order`, `travel-guide-assets-og-only`, `travel-guide-text-edits-by-approval` (teks halaman berubah hanya atas persetujuan per halaman), ~~`ia-audit-travel-guide-keeps-eleven-guides`~~ (superseded 2026-12-08 oleh `audit-pack-2026-12-08-owner-choices`: rijik-monthly-closure dan police-escort-for-groups digabung + 301, hub + 9 panduan), `menu-names-live-in-page-sources`, `page-faq-owns-its-qa-and-may-restate-the-page`, `tour-page-ijen-screening-one-home`, `answer-first-uplift-measured`. Aturan data CLAUDE.md: skrining Ijen wajib tanpa bingkai bersyarat; SE.1658 ≠ SE.35; tanpa jendela masa berlaku surat sehat.

## 7. Penguji
Ekosistem (`test:schema`, CI): `travel-guide-source-shape`, `travel-guide-hub`, `travel-guide-nav-names`, `travel-guide-eeat-schema`, `ijen-guide-schema`, `ijen-screening-sop`, `faq-items`, `single-home-families`, `closure-remedy-single-rule`, `document-citations`; `check:single-home` (baseline 0). Pasca-deploy: `verify-live-parity.mjs` (answerFirst + menu). Web (CI sejak 2026-11-21): `test:travel-guide-routes`, `validate:public-routes`.

## Selisih live vs kontrak (satu butir, dampak)
| # | Selisih | Dampak |
|---|---|---|
| G0 | SE.2047 butir b: pengunjung dilarang menuju dasar kawah/pengendalian sulfatara. Sumber menulis turun ke dasar kawah: 13 kontrak tur Ijen ("Mandatory during descent to crater floor"), `best-time-to-visit` ("descent to the sulfur lake", 2x), `weather-and-closures` (blue fire "at the crater floor"), blog, `ijen-crater.content.json` ("requires PVMBG clearance") | SELESAI lokal 2026-11-25 (pemilik: tamu hanya di bibir kawah): 27 kalimat di 25 sumber/kontrak diselaraskan ke SE.2047; penjaga `ijen-rim-only-access.test.mjs` |
| G1 | Jam: SE.2047/K.2/BIDTEK.1/KSA/8/2023 (bukti tersimpan 2026-11-25) = pendakian 02.00-12.00 WIB; SE.1658 (2024) tidak menyebut jam lain. Bertentangan: `best-time-to-visit` "between midnight and 03:00 AM", `destinations-master.json` "visible midnight–04:00 AM", `ijen-crater.content.json` "Start trek at midnight (01:00 AM)". Sesuai: `ijen-crater.content.json` "trek start at Paltuding trailhead 02:00" | SELESAI lokal 2026-11-25: jam diselaraskan ke 02:00 WIB (SE.2047) di best-time-to-visit, destinations-master, ijen-crater |
| G2 | FAQ panduan minta tamu membawa headlamp, `gearItems` kontrak menyebut disediakan (`brief-v1.3-open` 6) | Tinggi: tamu salah persiapan |
| G3 | 3 panduan tanpa FAQ (`mount-bromo-logistics`, `tumpak-sewu-logistics`, `police-escort-for-groups`) sehingga tanpa FAQPage | Sedang: lebih sedikit tanya-jawab yang bisa dikutip AI |
| G4 | `packing-and-fitness` "Follow instructions regarding screening" tidak menyatakan skrining wajib | Sedang: bertentangan lunak dengan aturan wajib |
| G5 | 9 panduan masih memakai gambar OG bawaan (keputusan `travel-guide-assets-og-only`, menunggu gambar pemilik) | Sedang: tampilan saat dibagikan |
| G6 | Kontrak bagian 2: slot URL dokumen SE.35 masih kosong (backlog `se35-source-url-slots`) | Sedang: bukti fakta wajib belum di samping fakta |
| G7 | H2 sama dengan H1 di travel-guide (STATUS sisa `:573`) | Rendah |

## Aturan lama yang tercakup kontrak ini (untuk dihapus setelah kontrak dikunci; tidak dihapus sendiri)
- `state/context/families.md` bagian travel-guide -> diganti satu baris penunjuk ke kontrak ini.
- `D:/jvto-web/.claude/rules/page-families.md`, bagian travel-guide (bila ada) -> penunjuk ke kontrak ini.
- Memori `project_travel_guide_pilot_2026-10-18.md` (pilot selesai) -> hapus, indeks MEMORY.md ikut.
- `state/explored.md` baris "Pilot travel-guide" -> penunjuk ke kontrak ini.
