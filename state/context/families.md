# Peta keluarga halaman (konteks dasar, bagian 1)

Ditulis 2026-11-21 (sesi 1 cetak biru `state/blueprint-konteks-dasar-dua-repo.md`). Dikumpulkan oleh 12 subagen baca-saja (satu keluarga per subagen), temuan diuji ulang oleh 10 pembantah independen sebelum ditulis. Label: **[terukur]** = dibaca/dijalankan; **[dugaan]** = belum diverifikasi.

**Cara pakai.** Sebelum tugas halaman: cari keluarganya di tabel ringkas, baca bagiannya, buka berkas yang ditunjuk. Jangan kutip angka dari sini; jalankan pengukurnya.

**Pengukur cakupan.** `node state/context/check-family-coverage.mjs` -> setiap rute di `5-experience-engine/manifests/route-output-index.json` wajib masuk tepat satu keluarga (exit 1 bila tidak). Saat ditulis: 339 rute, 0 tanpa keluarga [terukur]. Rute baru di luar pola = tambah keluarga di skrip DAN di berkas ini.

**Sumber daftar keluarga.** Index ekosistem (13 keluarga di skrip) + `D:/jvto-web/src/lib/routes/publicRouteContract.ts` (16 baris kontrak). Dua keluarga hanya ada di kontrak web, tidak di index (by design): `entity-static` dan `destination-detail`. Kontrak menggabung home+contact+isic+markets sebagai `root-static`; di sini dipecah karena sumber dan keputusannya berbeda (keputusan sesi ini, satu baris).

## Ringkas

| Keluarga | Rute (pengukur) | Folder sumber ekosistem | Pembaca teks web | Pemilik schema |
|---|---|---|---|---|
| home | `/` | `1-knowledge-and-evidence-core/home/index.source.json` | `src/app/(website)/page.tsx` + `components/website/Home/*` | eko (`build-home-schema.mjs`) + web extraSchemas |
| contact | `/contact` | `contact/index.source.json` | `contact/page.tsx` -> `ContactPage.tsx` | eko |
| isic-markets | `/isic/student-package`, `/markets/{singapore,malaysia}` | `isic/`, `markets/` | `staticPageAdapter`, `ecosystemContent/markets.ts` | eko + web (`buildIsicSchemas.ts`, `buildMarketSchemas`) |
| entity (hanya web) | `/entity` | `organization-identity/external-entities.json` (bukan route source) | `ecosystemContent/externalEntities.ts` | web penuh (`entity/page.tsx`) |
| why-jvto-static | 6 rute | `why-jvto/*.source.json` | `why-jvto/{page,<slug>/page}.tsx`, `familyNav.ts` | eko + web faqSchema |
| review-detail | `/why-jvto/reviews/:id` | `credentials-and-public-evidence/reviews.json` | `why-jvto/reviews/[id]/page.tsx`, `ecosystemContent/reviews.ts` | eko (`generate-review-schema.mjs`) + web page node |
| crew-detail | `/why-jvto/our-team/:code` | `people-and-crew/people.json` + `why-jvto/our-team-<code>.source.json` | `why-jvto/our-team/[slug]/page.tsx`, `canonicalPeople.ts` | eko (`build-person.mjs`); web cadangan (`buildTeamSchemas.ts`) |
| verify-jvto | 5 rute | `credentials-and-public-evidence/verify-jvto-pages/*.source.json` | `verify-jvto/**/page.tsx` | eko + web (DigitalDocument, GovernmentPermit, Doctor, Founder) |
| travel-guide | hub + 11 | `travel-guide/*.source.json` | `EcosystemTravelGuidePage.tsx`, `travelGuideNav.ts` | eko; web FAQ ganda (dibuang bila eko ada) |
| policy | 4 rute | `policies/*.source.json` | `policy/page.tsx`, `PolicyEcosystemPage.tsx` | eko + web (`buildPolicySchemas.ts`) |
| destinations-index | `/destinations` | `destinations/index.source.json` + 5 `destination-knowledge/*.content.json` | `destinations/page.tsx`, `DestinationsHub` | web (CollectionPage) + lapisan WebPage eko |
| destination-detail | `/destinations/:slug` (5) | `destination-knowledge/*.content.json` | `destinationDetail.ts` | ekosistem (`generate-destination-schema.mjs`, Wave 2 2026-11-30); web menambah status PVMBG runtime |
| tours-index | `/tours`, `/tours/from-{bali,surabaya}` | `tours/{index,from-bali,from-surabaya}.source.json` + kontrak produk | `tours/**/page.tsx`, `hubCopy.ts` | eko WebPage saja; web CollectionPage/ItemList/Breadcrumb |
| tour-detail | `/tours/from-{bali,surabaya}/:slug` (= jumlah `*.product-contract.json`) | `2-product-and-commercial-core/tour-products/*.product-contract.json` | `lib/tours/pdpPage.tsx`, `tourPackageDetail.ts` | eko (`build-tourist-trip.mjs`) + web Breadcrumb/review |
| blog | `/blog` + 3 post | `blog/*.source.json` | `blog/page.tsx`, `[slug]`, 1 halaman khusus | eko BlogPosting; web CollectionPage/Breadcrumb |

Pola lintas keluarga (berlaku hampir semua): web memakai `loadEcosystemPage` (`src/lib/ecosystemContent/staticPageAdapter.ts`) untuk meta/konten; `PageJsonLdCombined.tsx` menaruh graph ekosistem lebih dulu lalu menambah node runtime web (first-wins dedupe, singleton dibuang bila sudah ada). Hampir semua tes ekosistem ada di rantai `test:schema` (dijalankan CI `deploy-vps.yml:136`). Kontrak web menandai `schemaOwner: "unconfirmed"` di semua keluarga.

---

## home
- **Rute:** `/` (website + schema output ada).
- **Sumber:** `home/index.source.json`: meta (termasuk answerFirst), seo, faq, `content.payload` (heroChip, `layout` 12 id, ctas, `sections`, `pageContent.schemaFacts/claimIds`). Berkas tangan yang ikut dibaca: `organization.json`, `entity-graph-schema-facts.json`, `contact/index.source.json` (openingHours), `credentials.json`, `reviews.json`, `review-platforms.json`, `verify-jvto-assets-inventory.json`, kontrak produk (kartu tur), `destination-knowledge/*`.
- **Pemilik teks:** `payload.sections[id]` -> `page.tsx` `findSection(id)` -> `components/website/Home/*`. Kartu tur `getEcosystemPackagesList`; angka live `lib/publicContent/liveNumbers`.
- **Pemilik schema:** eko `render-web-content-sources.mjs:335` + `scripts/lib/build-home-schema.mjs` (Organization, WebPage, ItemList/OfferCatalog, FAQPage). Web menambah Founder, Doctor, BBKSDA, DefinedTerm, Service, WebApplication, StatusAnnouncement (feed vulkanik live).
- **Penguji:** eko `home-copy-coherence`, `home-crew-sync`, `home-ijen-medical`, `home-proof-library`, `home-schema-graph`, `home-source-integrity` (semua `test:schema`). Web `test:home-layout`, `test:home-copy`, `test:volcano-status`, `check:typed-text`.
- **Keputusan:** `home-layout-owned-by-ekosistem`; `homepage-answer-block` -> `-reversed` -> `-restored` (berlaku: tanpa blok answer-first); `home-word-budget-source-only`; `reviews-section-kept-as-live`; `live-numbers-not-typed-in-prose`; `crew-permanent-proof-from-reviews`; `weave-all-evidence-ledger`. Memori: 10 kartu tur dipertahankan.
- **Terbuka:** P1 approval-list A2 (pengulangan di `/`: skrining Ijen, NIB, Tourist Police) di `state/qa/ia-ssot-audit-2026-11-20/approval-list.md`.
- **Temuan:** S1, G1, W1 (bagian Temuan).

## contact
- **Rute:** `/contact`. **Sumber:** `contact/index.source.json` (`content.payload.pageContent`, wajib berisi whatsapp).
- **Pemilik teks:** `loadEcosystemPage` -> `contact/page.tsx` -> `components/website/ContactPage.tsx`; kartu klaim `claimEvidence`.
- **Pemilik schema:** eko (Organization|TravelAgency|LocalBusiness + WebPage); web hanya Breadcrumb.
- **Penguji:** eko `single-home-families`, `document-citations` (nib, tdup, ahu). Web `validate-public-route-contract.test.ts`, `no-new-fallback.test.ts`.
- **Keputusan:** `web-renders-never-authors`.
- **Terbuka:** E7 handoff open-items (email dikaburkan Cloudflare, tidak ada di llms.txt).

## isic-markets
- **Rute:** `/isic/student-package`, `/markets/singapore`, `/markets/malaysia`. **Sumber:** `isic/student-package.source.json`, `markets/{singapore,malaysia}.source.json` (punya faq).
- **Pemilik teks:** isic `loadEcosystemPage` + `getEcosystemPackagesList` + `applyLiveNumbers`; markets `src/lib/ecosystemContent/markets.ts` -> `MarketPageSections.tsx`.
- **Pemilik schema:** eko dasar + web (`buildIsicSchemas.ts` daftar paket; `buildMarketSchemas` + `buildResolvedFaqSchema`).
- **Penguji:** eko `document-citations`, `single-home-families`, `entity-weave`. Web `blog-isic-schema.test.ts`.
- **Keputusan:** `live-numbers-not-typed-in-prose`, `page-faq-owns-its-qa-and-may-restate-the-page`.
- **Terbuka:** tidak ada.

## entity (hanya di kontrak web)
- **Rute:** `/entity`; tidak ada di index (benar, by design).
- **Sumber:** bukan route source; teks dari `organization-identity/external-entities.json` (`pageCopy`, `answerFirst`, record lembaga) dan `entity-graph-schema-facts.json`.
- **Pemilik teks:** `src/lib/ecosystemContent/externalEntities.ts` -> `entity/page.tsx`. Beberapa label diketik di web (Temuan W1).
- **Pemilik schema:** web penuh (`entity/page.tsx` merakit graph sendiri, tidak lewat `PageJsonLdCombined`); `globalEntityNodes.ts`, `entityGraph.ts`.
- **Penguji:** eko `route-schema-contract` (grup entity "not-enforced-here"), `web-schema-facts-complete`. Web `global-entity-nodes.test.ts`.
- **Terbuka:** STATUS.yaml `T04_ENTITY_NO_GLOBAL_NODES`.
- **Batas:** karena bukan route source, `check:single-home`, larangan kata, dan index tidak mencakup halaman ini.

## why-jvto-static
- **Rute:** `/why-jvto`, `/the-jvto-difference`, `/reviews` (hub), `/our-story`, `/our-team` (hub), `/community-standards`.
- **Sumber:** `why-jvto/{index,the-jvto-difference,reviews,our-story,our-team,community-standards}.source.json` (meta, seo, content, faq). Berkas tangan: `people.json`, `review-platforms.json`, `reviews.json`, `5-experience-engine/evidence-amplification/claim-registry.public.output.json`, `organization.json`.
- **Pemilik teks:** meta lewat `staticPageAdapter`; `/reviews` lewat token `applyLiveNumbers`; nama menu `meta.navLabel/navOrder` -> `src/lib/ecosystemContent/familyNav.ts` (`getWhyJvtoNav`, sudah pakai `cache()`) -> WhyNav/sidebar. `meta.summary` hanya tampil di hub.
- **Pemilik schema:** eko (WebPage+FAQPage+Org; our-team CollectionPage/ItemList; our-story `build-brand-schema.mjs`; reviews ItemList). Web menambah faqSchema lokal dan Review nodes.
- **Penguji:** eko `brand-pages-schema`, `our-team-hub`, `single-home-families` (baseline why-jvto = 1 kunci), `route-schema-contract`, `verify-live-parity-menu`, `travel-guide-nav-names`, `faq-items`, `trust-claims-integrity`, `credentials-single-home`, `crew-profile-graph`. Web `test:travel-guide-routes` (di CI lewat `guards.yml` sejak 2026-11-21; dikoreksi 2026-11-30).
- **Keputusan:** `menu-names-live-in-page-sources`, `single-execution-order-2026-11-20`, `live-numbers-not-typed-in-prose`, `crew-permanent-proof-from-reviews`, `all-guides-attended-bbksda-training`, `weave-all-evidence-ledger`, `answer-first-uplift-measured`.
- **Terbuka:** handoff open-items W0 (skin-v2 bentrok sidebar), W3 (nama halaman diketik di web: crumb our-story/our-team/community-standards, `WhyShell.tsx`), W5 (aria-current), W6 (overflow 768px, `Split.tsx:44`), W7, W10 (hub our-team tanpa menu), E1, P1 (A3/A8). STATUS `TYPED_TEXT_NEXT_DEBT`, `NAV_READER_FOLLOWUPS`.
- **Koreksi butir lama [terukur]:** W4 ("familyNav tanpa cache()") sudah tidak berlaku; W8 ("NAV_READER_FOLLOWUPS belum ada") sudah tidak berlaku (ada di STATUS.yaml).

## review-detail
- **Rute:** `/why-jvto/reviews/:id`, satu per record `reviews.json`; hanya schema output. CI (`deploy-vps.yml` ~161-198) membandingkan jumlah rute dengan `reviews.length`, tanpa angka tetap.
- **Sumber:** `credentials-and-public-evidence/reviews.json` (id, platform, customerName, date, star, review, packageSlug, crewCodes, packageAttribution), `review-platforms.json` (rating, profiles), `people.json`. Sync `scripts/sync-google-reviews.mjs` hanya memperbarui `platforms.google`.
- **Pemilik teks:** `ecosystemContent/reviews.ts` (`getEcosystemReviewById`); kru lewat `canonicalPeople` + `reviewLinker.ts`; total platform `reviewPlatforms.ts`. Judul/deskripsi dirakit web `src/lib/seo/reviewDetailMeta.ts`. Halaman 404 bila record atau schema hilang.
- **Pemilik schema:** eko `scripts/generate-review-schema.mjs` + `scripts/lib/review-schema/build-review-nodes.mjs` (Review, Org ringkas, TouristTrip stub; juga ItemList hub dan aggregateRating PDP). Web: `buildReviewPageNode.ts`, Breadcrumb, Person.
- **Penguji:** eko `test:review-schema` (CI + preflight), `route-schema-contract`, `crew-profile-graph`, `our-team-hub`, `no-hand-typed-live-numbers`. Web `test:review-page-layer`, `test:review-text`, `validate:review-pages`.
- **Keputusan:** `review-permalinks-stay-indexed`, `review-pages-unscored-reported`, `per-tour-aggregate-rating`, `review-package-attribution-by-inference`, `live-numbers-not-typed-in-prose`.
- **Terbuka:** backlog `pdp-reviews-twelve-packages-unattributed`, `brief-v1.3-open` (reviewDistribution tanpa pembaca), `tour-pdp-v2`. STATUS `REVIEW_SNIPPETS_SCHEMA_FIX` (pemilik klik Validate Fix di GSC), `REVIEW_CREW_ATTRIBUTION_2026_10_19`, `TRIPADVISOR_LIVE_UNVERIFIED`.
- **Temuan:** R1 (bagian Temuan).

## crew-detail
- **Rute:** `/why-jvto/our-team/:code`; jumlah = roster terbit `people.json` (aturan: KTA HPWKI `pending` -> `crew.unpublished`, tidak dirender).
- **Sumber:** `people-and-crew/people.json`, `people-and-crew/crew-reviews.json`, `why-jvto/our-team-<code>.source.json` (meta, answerFirst), hub `why-jvto/our-team.source.json` `crew_grid` (bio), `5-experience-engine/reviews/*crew*.json`.
- **Pemilik teks:** `why-jvto/our-team/[slug]/page.tsx`: meta dari `loadEcosystemPage`, roster dari `canonicalPeople.ts`, bio dari `crew_grid` dicocokkan dengan **nama depan** (bukan kode). Label diketik `page.tsx:226,228` (W3).
- **Pemilik schema:** eko `scripts/lib/build-person.mjs` (ProfilePage + Person). Web `buildTeamSchemas.ts` hanya cadangan bila output eko tidak ada.
- **Penguji:** eko `crew-profile-graph`, `crew-operational-profile`, `our-team-hub`, `person-profile-assets`, `home-crew-sync`, `llms-people-section`. Web `test:crew-graph` (di CI lewat `guards.yml`; dikoreksi 2026-11-30).
- **Keputusan:** `all-guides-attended-bbksda-training` (pemandu saja, bukan pengemudi), `crew-permanent-proof-from-reviews`, `weave-all-evidence-ledger`, `english-first-credential-names`. Memori: pemegang KTA = kru JVTO; KTA bukan jangkar.
- **Terbuka:** `brief-v1.3-open` (routeFamiliarity, assignmentModel, escalationRole hanya di llms.txt), W3.
- **Temuan:** C1, C2 (bagian Temuan).

## verify-jvto
- **Rute:** `/verify-jvto`, `/legal`, `/press-recognition`, `/history-artifacts`, `/police-safety`.
- **Sumber:** `credentials-and-public-evidence/verify-jvto-pages/*.source.json`; juga `police-authority.json`, `credentials.json`, `trust-claims.json`, `verify-jvto-ssot.json`, `verify-jvto-assets-inventory.json`, `organization.json`.
- **Pemilik teks:** `content.payload.pageContent` (aturan G3: tanpa fallback) -> `verify-jvto/**/page.tsx`. page.owner `legal` (hub, legal, police-safety) / `editorial` (press, history).
- **Pemilik schema:** eko (`build-organization.mjs`, `build-police-authority.mjs` hanya untuk police-safety, `schema-contract.mjs`). Web menambah DigitalDocument (SHA-256), GovernmentPermit, BBKSDA, Doctor, Founder (`verify-jvto/schema.ts`, `legal/page.tsx`, `entityGraph.ts`).
- **Penguji:** eko `trust-claims-integrity`, `verify-jvto`, `verify-pages-evidence`, `legal-hash-table`, `legal-page-content-keys`, `credentials-single-home`, `tourist-police-term-locked`, `evidence-ledger`, `evidence-amplification`. Workflow `verify-evidence-hashes.yml`.
- **Keputusan:** `verify-jvto-is-the-next-page-family`, `sprin-no-end-date-in-force`, `se-35-document-not-chased`, `sip-document-redaction-deferred`, `english-first-credential-names`, `weave-all-evidence-ledger`. Tahun: `trust-claims.json` `_comment` DEC-002 (`legal_incorporation_year: null`), `organization.json` `foundingDate` 2015 = era merek. Memori: istilah "Tourist Police-Led" dikunci.
- **Terbuka:** backlog `verify-evidence-hashes-token-missing` (pemilik: `JVTO_WEB_READ_TOKEN`; workflow mingguan gagal sejak 09-21, tanggal verifikasi di halaman menua), `se35-source-url-slots`, `ia-ssot-audit-2026-11-20`.
- **Temuan:** S1 (bagian Temuan).

## travel-guide
- **Rute:** hub + 11 panduan. Daftar web diketik sengaja di kontrak sebagai pembanding independen; sitemap dan `generateStaticParams` membaca index.
- **Sumber:** `travel-guide/*.source.json` (navLabel, navOrder unik, `meta.scope`). `health-and-safety-rules/ijen-screening-sop.json` TIDAK dirender; hanya dijaga oleh tes `ijen-screening-sop`.
- **Pemilik teks:** `website.ts`, `travelGuideNav.ts` (halaman tanpa label dibuang), `EcosystemTravelGuidePage.tsx`. meta.owner `operations` (11) / `editorial` (faq).
- **Pemilik schema:** eko (`render-web-content-sources.mjs`: ItemList hub, Ijen extras, `build-article-eeat-schema.mjs`, FAQPage `#faq` di halaman yang punya FAQ). Web juga merakit FAQPage dengan `@id` sama; dibuang bila graph eko ada (lihat V8).
- **Penguji:** eko `travel-guide-source-shape`, `travel-guide-hub`, `travel-guide-nav-names`, `travel-guide-eeat-schema`, `ijen-guide-schema`, `ijen-screening-sop`, `faq-items`, `single-home-families`, `closure-remedy-single-rule`, `document-citations`, `check:single-home` (baseline kosong). Web `test:travel-guide-routes`, `validate:public-routes` (keduanya di CI lewat `guards.yml`; dikoreksi 2026-11-30), `audit:travel-guide:live` manual.
- **Keputusan:** `travel-guide-pilot-order`, `travel-guide-assets-og-only`, `travel-guide-text-edits-by-approval` (teks berubah hanya atas persetujuan pemilik per halaman), ~~`ia-audit-travel-guide-keeps-eleven-guides`~~ (superseded 2026-12-08: hub + 9 panduan, dua digabung + 301, `state/redirects-2026-12-08.json`), `menu-names-live-in-page-sources`, `page-faq-owns-its-qa-and-may-restate-the-page`.
- **Terbuka:** approval-list A2/A3/A5/A6/A8; `brief-v1.3-open` (FAQ minta bawa headlamp vs gearItems "disediakan"); W1, E1, E8; STATUS `BLUE_FIRE_HOURS_SOURCE_CONFLICT` (jam api biru berbeda antar sumber), 9 gambar OG menunggu pemilik.
- **Cek aturan [terukur]:** skrining Ijen wajib untuk semua tamu, tanpa bingkai bersyarat. Kalimat samar: `packing-and-fitness.source.json` ~128 "Follow instructions regarding screening" (tidak salah, tidak tegas; perubahan teks butuh persetujuan per halaman).

## policy
- **Rute:** `/policy`, `/policy/booking-payment-cancellation`, `/policy/inclusions-exclusions`, `/policy/privacy`.
- **Sumber:** `policies/*.source.json` (meta.owner `legal`).
- **Pemilik teks:** `policy/page.tsx` (pageContent + `officialBody` dari `page.body`, wajib tetap ada), subhalaman lewat `PolicyEcosystemPage.tsx`; menu `sidebar.tsx`.
- **Pemilik schema:** eko + web `src/lib/schemas/buildPolicySchemas.ts` (ItemList nama kebijakan diketik di web, FAQ, SpecialAnnouncement "Lifetime Package Credit Policy" dari `schemaFacts`).
- **Penguji:** eko `legal-page-content-keys`, `policy-version-claims`, `policy-literals-in-sync`, `legal-hash-table`, `single-home-families` (baseline policies = 3 kunci, sengaja), `retired-terms` (melarang "Travel Credit"). Web: tidak ada tes khusus; gerbang deploy `audit:ecosystem-visible-content`.
- **Keputusan:** `policy-pages-source-copies-are-intentional`, `policy-hub-precedence-shown-twice-until-gate-changes`, `privacy-policy-legacy-url-redirects`, `menu-names-live-in-page-sources`, `six-questions-block-stays-on-its-pages`.
- **Terbuka:** `brief-v1.3-open` butir 6 (gearItems helm/headlamp vs POL-IE-06), W3 (`Footer.tsx:169,171`), W5, cabang `fix/privacy-policy-redirect`.
- **Cek aturan [terukur]:** tidak ada "Travel Credit" yang tampil ke pengunjung di kedua repo. Sisa nama internal (`buildJvtoTravelCreditAnnouncementSchema`, `#travel-credit-announcement`, `travelCreditAnnouncement`, `JVTO_TRAVEL_CREDIT`) tidak tampil; `@id` publik ikut graph [dugaan: mengganti `@id` memutus referensi, jangan disentuh tanpa alasan].

## destinations-index
- **Rute:** `/destinations`. **Sumber:** `destinations/index.source.json` (meta, answerFirst, `pageContent.transportNote/transportHeading/detailCopy`); kartu dari 5 `destination-knowledge/<slug>.content.json`.
- **Pemilik teks:** `getEcosystemPageSeo`, `getEcosystemDestinationsList` (`destinationDetail.ts`) -> `DestinationsHub`.
- **Pemilik schema:** web merakit CollectionPage/ItemList; dari eko hanya lapisan WebPage (`getEcosystemWebPageLayer`).
- **Penguji:** `check:single-home` grup destinations; web `test:routes`, `validate:public-routes`.
- **Terbuka:** STATUS FAQPage `/destinations` DEFERRED.

## destination-detail (schema di ekosistem sejak 2026-11-30, Wave 2)
- **Rute:** `/destinations/:slug` (ijen-crater, mount-bromo, madakaripura-waterfall, papuma-beach, tumpak-sewu-waterfall). Daftar runtime = `KNOWN_SLUGS` diketik di `destinationDetail.ts`; revalidasi CI membaca isi folder.
- **Sumber:** `destination-knowledge/*.content.json` (tangan, tidak dirender; `meta_description_override` boleh diubah, memori 2026-09-27). Label dari `detailCopy` di `destinations/index.source.json`. `ijen-incidents.json` dibaca `scripts/lib/operating-facts.mjs`.
- **Pemilik teks:** `getEcosystemDestinationDetail/Copy`. Beberapa judul dan fallback diketik di web (W1).
- **Schema:** `scripts/generate-destination-schema.mjs` (WebPage, TouristAttraction, TouristDestination, ItemList `#tours-including`, FAQPage) + 5 entri `route-output-index.json` (tanpa `websiteOutput`). Web menggabung lewat `PageJsonLdCombined` dan hanya menambah node status PVMBG.
- **Pemilik schema:** web `buildDestinationsSchemas.ts` (TouristAttraction dengan `@type` dari `schema_json`, ItemList tur).
- **Penguji:** web `test:destination-identity`, `test:destination-practical` (di CI); eko `web-schema-facts-complete`, `ijen-incidents`, `no-volatile-facts`, `server-file-access`, `check:single-home --within-file`. Perubahan `content.json` = deploy PENUH.
- **Keputusan:** `stale-twins-removed`, `madakaripura-height`, `all-inclusive-no-entry-prices-in-copy`.
- **Terbuka:** `brief-v1.3-open` (destinations-master vs content.json: musim kemarau, tingkat usaha Tumpak Sewu), `tour-pdp-v2`.
- **Temuan:** D0, D1 (bagian Temuan).

## tours-index
- **Rute:** `/tours`, `/tours/from-bali`, `/tours/from-surabaya`.
- **Sumber:** `tours/index.source.json` (navLabel "All Tours", answerFirst dengan `{PACKAGE_COUNT}`, `hubSharedCopy`, `hubFaqPairs`), `from-bali.source.json`, `from-surabaya.source.json`; kartu dan harga dari kontrak produk.
- **Pemilik teks:** `tours/**/page.tsx` (`loadEcosystemPage`, `getEcosystemPageSeo`), `lib/tours/hubCopy.ts`, token `liveNumbers`, FAQ `lib/tourFaqs`, kartu `tourPackageDetail.ts` -> `ToursPageClient.tsx`/`TourCard.tsx`.
- **Pemilik schema:** eko hanya Org + WebPage; web merakit CollectionPage, BreadcrumbList, ItemList, FAQPage (`buildToursHubSchemas.ts`). Bentuknya berbeda di tiga hub (W2).
- **Penguji:** eko `tour-hub-display-price`, `package-count-titles`, `schema-size-budget`, `live-html-audit`. Web `tour-hub-copy.test.ts`, `tour-display-price`, `tour-offsite-correlation`, `tour-schema-single-product`, `test:tour-faq`, `test:faq-reachability`.
- **Keputusan:** `live-numbers-not-typed-in-prose`, `fact-registry-arbitrates-conflicts`, `all-inclusive-no-entry-prices-in-copy`, `vehicle-capacity-ladder`, `solo-guest-mpv-aligned`, `tour-usp-vs-highlights-two-surfaces`. Harga tampil = tier 2 pax (keputusan pemilik 2026-10-25, lihat V9).
- **Terbuka:** `brief-v1.3-open` (waktu tempuh Banyuwangi ke basis Ijen bertentangan, ditahan); STATUS `T04_CONTRACT_GAPS_INDEX_PAGES` (WebPage vs CollectionPage DEFERRED, butuh izin pemilik).

## tour-detail
- **Rute:** `/tours/from-{bali,surabaya}/:slug`; jumlah = `*.product-contract.json` (CI menghitung). Hanya schema output.
- **Sumber:** `2-product-and-commercial-core/tour-products/*.product-contract.json` (name, description, answerFirst, inclusions, itineraryDays, faqs, marketing.*, audienceFit, dll.). Blok turunan ditulis ke kontrak oleh `scripts/derive-tour-pdp-fields.mjs` + `scripts/lib/tour-pdp-fields.mjs`. Teks bersama `tours/tour-detail-copy.json`, `tours/faq-spine/tour-spine-faq.source.json`; Ijen `ijen-crater-tour-requirements.json`, `health-requirements/ijen-health-requirements-by-product.json`.
- **Pemilik teks:** web membaca kontrak mentah (`tourPackageDetail.ts`) -> `lib/tours/pdpPage.tsx`; `[slug]/page.tsx` hanya pembungkus.
- **Pemilik schema:** eko `scripts/lib/build-tourist-trip.mjs` via `generate-tourist-trip-schema.mjs` (TouristTrip, Product, Offer). Web menambah Breadcrumb, image, subjectOf, dan menimpa name/description WebPage; Product.review datang dari node ekosistem (`build-review-nodes.mjs`), web hanya merendernya (dikoreksi 2026-11-30).
- **Penguji:** eko 17 tes tur di `test:schema` + `scripts/verify-live-parity.mjs` pasca-deploy (nama tur, judul hari, harga From). Web `test:tour-family:ci`, `test:tour-schema`, `test:tour-booking-terms`.
- **Keputusan:** `tour-page-ijen-screening-one-home`, `tour-usp-vs-highlights-two-surfaces`, `per-tour-aggregate-rating`, `all-inclusive-no-entry-prices-in-copy`, `vehicle-capacity-ladder`, `web-renders-never-authors`. Memori: itinerary inti, Trip Highlights sebelum itinerary.
- **Terbuka:** backlog `tour-pdp-v2` (`pdpLayoutEnabled` true di 17/17, tanpa pembaca web; dikoreksi 2026-11-30), `volcano-status-typed-in-contracts` + `volcano-status-sentence-in-contracts` (kalimat "As of 2026-05-16"), `pdp-reviews-twelve-packages-unattributed`; STATUS `PDP_ADDON_MODAL_SKIP_DEAD_END`, bandingkan `tour-traffic-before.json` sekitar 2026-11-22.
- **Cek aturan [terukur]:** tidak ada bingkai skrining bersyarat di kontrak.
- **Temuan:** D1 (bagian Temuan).

## blog
- **Rute:** `/blog` + 3 post. `why-not-unlicensed-ijen-operator` punya `page.tsx` khusus (segmen statis menang atas `[slug]`).
- **Sumber:** `blog/*.source.json` (post umum `body_md`; post khusus `pageContent`).
- **Pemilik teks:** `src/lib/ecosystemContent/blog.ts` (membaca website-output, tidak pernah sumber mentah). Tanggal yang tampil = `lastReviewed`, bukan tanggal terbit.
- **Pemilik schema:** eko `["WebPage","BlogPosting"]`; web CollectionPage/ItemList (`buildBlogSchemas.ts`) + Breadcrumb; web juga punya tabel alias EEAT sendiri di `blog.ts`.
- **Penguji:** eko `blog-eeat-schema`, `document-citations`, `ijen-incidents`, `single-home-families`, `travel-guide-eeat-schema`. Web CI hanya `test:article-byline`, `test:blog-eeat-schema`.
- **Keputusan:** `web-renders-never-authors`, `answer-block-fd-workstream-closed`.
- **Terbuka:** backlog `se35-source-url-slots` (pemilik menyediakan URL).
- **Cek aturan [terukur]:** surat sehat wajib untuk semua tamu, prosa mengutip SE.35 (bukan SE.1658), tanpa jendela masa berlaku.
- **Temuan:** B1, B2, W1 (bagian Temuan).

---

## Temuan

Tiap temuan diuji satu pembantah independen (workflow `verify-family-findings`, 10 agen) sebelum ditulis. Jalur: A = diperbaiki sesi ini; B = `state/fix-ready/`; C = ke pemilik; N = bukan cacat (dicatat agar tidak ditemukan ulang).

| ID | Keluarga | Temuan | Jalur |
|---|---|---|---|
| K0 | (peta) | Peta dan cetak biru menyebut keputusan tahun pendirian di `trust-claims.json` klaim C8. Salah: C8 = "Partners as Context". Keputusan ada di `trust-claims.json` `_comment` DEC-002 + `legal_incorporation_year: null`, dan `organization.json` `foundingDate` 2015 [terukur] | A: `two-repo-map.md`, cetak biru (termasuk prompt P2) dikoreksi |
| R1 | review-detail, why-jvto, home | `review-platforms.json`: `platforms.trustpilot` 61 vs `profiles[Trustpilot].reviewCount` 63; TripAdvisor `verifiedAt` 2026-04-22 padahal pemilik mengecek 2026-10-17 (STATUS `TRIPADVISOR_LIVE_UNVERIFIED`). Situs membaca `profiles` (tampil 63) [terukur] | A: 61->63, verifiedAt->2026-10-17; `state/external-parity/diff-2026-11-09.json` diregenerasi (`node scripts/external-parity.mjs`; tes `external-drafts` merah sebelum, hijau sesudah); `test:schema` + `test:review-schema` hijau. `llms.txt` belum dirender (lihat handoff) |
| V9 | tours-index, tour-detail | Harga tampil = tier 2 pax (pemilik 2026-10-25) tidak tercatat di `goals.json` `decisions[]`, hanya di memori, header tes, komentar kode [terukur] | A: keputusan `tour-display-price-two-pax` ditambahkan (51 keputusan) |
| D0 | destination-detail | `goals.json` backlog `brief-v1.3-open` (1) menulis "destinations-master has no reader"; salah: dibaca `crew-operational-profile.mjs` dan `tour-pdp-fields.mjs` [terukur] | A: catatan dikoreksi, konflik nilainya tetap terbuka |
| C1 | crew-detail | 11 nomor ponsel pribadi kru ada di `our-team.source.json` `crew_grid` dan terbaca publik tanpa token lewat `GET /api/website/page?route=/why-jvto/our-team` (live, 11/11 cocok). HTML situs tidak memuatnya [terukur] | C: `state/fix-ready/crew-phone-public-api.md` (rekomendasi: hapus) |
| G1 | semua (web) | 11 penjaga jvto-web tidak di CI; `validate:public-routes` merah sejak `fe89dd0d` (positif palsu `url("/")` di sitemap tur) [terukur] | A (2026-11-21): live di jvto-web `4e186387`; `guards.yml` jalan di PR dan sebelum tiap deploy |
| W1 | blog, tours-index, destination-detail, home, policy, crew-detail | Teks tampil/schema diketik di web (blog empty-state, dua kalimat hub tur, judul destinasi, node Service beranda, nama ItemList policy, wilayah destinasi), komentar kontrak basi (231, "no /entity source"), bio kru dicocokkan nama depan [terukur] | B: `state/fix-ready/web-authoring-drift-families.md` |
| W2 | tours-index | Tiga hub punya tiga bentuk schema; breadcrumb sub-hub tanpa level `/tours`; domain diketik di `/tours` [terukur]. `@type` CollectionPage vs WebPage = DEFERRED pemilik | B (breadcrumb, domain) di berkas W1; `@type` tetap DEFERRED |
| D1 | destination-detail, tour-detail | 35 berkas tanpa pembaca domain (`destination-activity-profiles.json`, 17 `*.itinerary.json`, 17 `*.pricing.json`); yang pertama terbaca publik lewat wildcard `server.mjs:89` [terukur] | B: `state/fix-ready/orphan-data-files-no-reader.md` (bandingkan dulu, hapus hanya atas izin) |
| S1 | 45 dari 51 sumber | `source_trace.source_files` menunjuk berkas yang sudah tidak ada (verify-jvto, our-team-*, home, dll.) [terukur] | N: riwayat migrasi yang disengaja; `no-retained-originals.test.mjs` justru mewajibkan berkas asli tetap terhapus. Jalur mati ikut terbit di knowledge feed, tidak merusak apa pun |
| V8 | travel-guide, why-jvto, markets, policy | Web juga merakit FAQPage; `PageJsonLdCombined.tsx:80,142-145` membuangnya bila graph eko punya FAQPage. Live: `/travel-guide/faq`, `/markets/singapore`, `/why-jvto` masing-masing tepat 1 FAQPage; `/policy` 0 (tidak punya FAQ) [terukur] | N; ganda hanya mungkin di cabang fallback saat ekosistem mati |
| B1 | blog | Dua post mendaftar SIP + SE.1658 di `evidenceDocumentSlugs`; prosa post medis mengutip SE.35. SE.35 tidak punya dokumen di ledger (`credentials.json` `bbksda-se-35` `media_sourced`, keputusan `se-35-document-not-chased`), jadi tidak bisa ditambah tanpa render gagal [terukur] | N; slot URL SE.35 = backlog `se35-source-url-slots` (pemilik) |
| B2 | blog | Tanggal yang tampil di post dan kartu = `lastReviewed`, bukan tanggal terbit [terukur] | N: dicatat; ubah hanya bila pemilik ingin tanggal terbit |
| C2 | crew-detail | `our-team-<code>.source.json` `meta.lastReviewed` 2026-08-05 vs `people.json` `profileReviewedAt` 2026-11-09 [terukur] | N: dua tanggal beda makna (halaman vs profil); jangan menyamakan tanpa tinjauan nyata |
| T1 | travel-guide | `ijen-screening-sop.json` tidak dirender; teks skrining di panduan ditulis tangan dan dijaga tes `ijen-screening-sop` [terukur] | N: by design, dicatat |
| X1 | why-jvto | Butir open-items W4 ("familyNav tanpa cache()") dan W8 ("NAV_READER_FOLLOWUPS belum ada") sudah tidak berlaku [terukur] | A: dicatat di handoff sesi ini untuk ditutup di open-items |

Cek aturan pemilik yang lulus [terukur]: skrining Ijen wajib tanpa bingkai bersyarat (panduan, kontrak, blog); "Lifetime Package Credit" tanpa sisa "Travel Credit" yang tampil; SE.1658 vs SE.35 tidak tertukar di prosa; tidak ada jendela masa berlaku surat sehat; `officialBody` `/policy` utuh; beranda tanpa blok answer-first (keputusan `-restored`).
