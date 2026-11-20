# Layer trace L1 → L2 → L3 untuk 26 Page_ID

Dibuat 2026-11-20T14:29:39.645Z. Potret: jvto-ekosistem `146ceaf4`, jvto-web `5aec52a4` (cabang `fix/pdp-itinerary-first`, checkout lokal, bukan live). Crawl live: brief v1.3, 19 Nov 2026 (345 URL).

Dokumen ini mencatat keadaan nyata. Tidak menilai sisi mana yang benar dan tidak memuat saran perbaikan.

## Aturan

| Tanda | Arti |
|---|---|
| VERIFIED | source + index entry + page.tsx present, audit plans no 301 |
| MISMATCH | present and served, while the audit row records a planned 301 that is not in the code |
| OBSOLETE | slug is redirected or exists in neither repo |
| UNVERIFIED | anything else; fixed in Fase 3 |
| [L1_ONLY] | in audit; no ekosistem source, no index entry, no page.tsx, no redirect |
| [L2_MISSING] | no *.source.json with this route |
| [L3_MISSING] | no page.tsx serves the slug and no redirect |
| [L3_REDIRECTED] | a redirect rule has this slug as its source |
| [EXTERNAL] | target is outside both repos (none of the 26 so far) |

Langkah L6 hanya memeriksa keberadaan token (nomor, kode, angka) dari sel audit `Entitas_Fakta_Terverifikasi` di file sumber L2 dan di website-output domain 5. Pemisah digit diabaikan. Bukan uji makna.

## Ringkasan

Status: VERIFIED 27, MISMATCH 2, OBSOLETE 2.

| Page_ID | Slug audit | Status | Label | Sumber L2 | page.tsx L3 | Token audit: di L2 / di keluaran / diperiksa |
|---|---|---|---|---|---|---|
| TG-01 | `/travel-guide` | VERIFIED | – | `1-…/travel-guide/index.source.json` | `travel-guide/page.tsx` | 5 / 5 / 6 |
| TG-02 | `/travel-guide/ijen-health-screening` | VERIFIED | – | `1-…/travel-guide/ijen-health-screening.source.json` | `travel-guide/[slug]/page.tsx` | 16 / 16 / 18 |
| TG-03 | `/travel-guide/packing-and-fitness` | VERIFIED | – | `1-…/travel-guide/packing-and-fitness.source.json` | `travel-guide/[slug]/page.tsx` | 3 / 2 / 5 |
| TG-04 | `/travel-guide/weather-and-closures` | VERIFIED | – | `1-…/travel-guide/weather-and-closures.source.json` | `travel-guide/[slug]/page.tsx` | 3 / 2 / 6 |
| TG-05 | `/travel-guide/best-time-to-visit` | VERIFIED | – | `1-…/travel-guide/best-time-to-visit.source.json` | `travel-guide/[slug]/page.tsx` | 4 / 3 / 4 |
| TG-06 | `/travel-guide/booking-information` | VERIFIED | – | `1-…/travel-guide/booking-information.source.json` | `travel-guide/[slug]/page.tsx` | 1 / 1 / 1 |
| TG-07 | `/travel-guide/faq` | VERIFIED | – | `1-…/travel-guide/faq.source.json` | `travel-guide/[slug]/page.tsx` | filled |
| TG-08 | `/travel-guide/mount-bromo-logistics` | VERIFIED | – | `1-…/travel-guide/mount-bromo-logistics.source.json` | `travel-guide/[slug]/page.tsx` | filled |
| TG-09 | `/travel-guide/tumpak-sewu-logistics` | VERIFIED | – | `1-…/travel-guide/tumpak-sewu-logistics.source.json` | `travel-guide/[slug]/page.tsx` | filled |
| TG-10 | `/travel-guide/safety-on-tours` | VERIFIED | – | `1-…/travel-guide/safety-on-tours.source.json` | `travel-guide/[slug]/page.tsx` | filled |
| TG-11 | `/travel-guide/police-escort-for-groups` | MISMATCH | – | `1-…/travel-guide/police-escort-for-groups.source.json` | `travel-guide/[slug]/page.tsx` | filled |
| TG-12 | `/travel-guide/rijik-monthly-closure` | MISMATCH | – | `1-…/travel-guide/rijik-monthly-closure.source.json` | `travel-guide/[slug]/page.tsx` | 1 / 1 / 1 |
| WHY-01 | `/why-jvto` | VERIFIED | – | `1-…/why-jvto/index.source.json` | `why-jvto/page.tsx` | 3 / 3 / 7 |
| WHY-02 | `/why-jvto/the-jvto-difference` | VERIFIED | – | `1-…/why-jvto/the-jvto-difference.source.json` | `why-jvto/the-jvto-difference/page.tsx` | 0 / 0 / 2 |
| WHY-03 | `/why-jvto/reviews` | VERIFIED | – | `1-…/why-jvto/reviews.source.json` | `why-jvto/reviews/page.tsx` | 0 / 0 / 8 |
| WHY-03A | `/why-jvto/reviews/[id]` | VERIFIED | – | `1-…/credentials-and-public-evidence/reviews.json` | `why-jvto/reviews/[id]/page.tsx` | 2 / 0 / 4 |
| WHY-04 | `/why-jvto/our-story` | VERIFIED | – | `1-…/why-jvto/our-story.source.json` | `why-jvto/our-story/page.tsx` | 10 / 10 / 12 |
| WHY-05 | `/why-jvto/our-team` | VERIFIED | – | `1-…/why-jvto/our-team.source.json` | `why-jvto/our-team/page.tsx` | 4 / 4 / 4 |
| WHY-05A | `/why-jvto/our-team/[nama]` | VERIFIED | – | `1-…/why-jvto/our-team-anjas.source.json` +10 | `why-jvto/our-team/[slug]/page.tsx` | filled |
| WHY-06 | `/why-jvto/community-standards` | VERIFIED | – | `1-…/why-jvto/community-standards.source.json` | `why-jvto/community-standards/page.tsx` | 3 / 3 / 3 |
| WHY-07 | `/why-jvto/proof-transparency` | OBSOLETE | [L2_MISSING] [L3_REDIRECTED] | – | redirect → `/verify-jvto` | filled |
| POL-01 | `/policy` | VERIFIED | – | `1-…/policies/index.source.json` | `policy/page.tsx` | 4 / 4 / 4 |
| POL-02 | `/policy/booking-payment-cancellation` | VERIFIED | – | `1-…/policies/booking-payment-cancellation.source.json` | `policy/booking-payment-cancellation/page.tsx` | 3 / 3 / 3 |
| POL-03 | `/policy/inclusions-exclusions` | VERIFIED | – | `1-…/policies/inclusions-exclusions.source.json` | `policy/inclusions-exclusions/page.tsx` | 1 / 1 / 2 |
| POL-04 | `/policy/privacy` | VERIFIED | – | `1-…/policies/privacy.source.json` | `policy/privacy/page.tsx` | 1 / 1 / 1 |
| POL-05 | `/privacy-policy` | OBSOLETE | [L1_ONLY] | – | – | filled |
| VER-01 | `/verify-jvto` | VERIFIED | – | `1-…/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json` | `verify-jvto/page.tsx` | empty |
| VER-02 | `/verify-jvto/legal` | VERIFIED | – | `1-…/credentials-and-public-evidence/verify-jvto-pages/legal.source.json` | `verify-jvto/legal/page.tsx` | empty |
| VER-03 | `/verify-jvto/police-safety` | VERIFIED | – | `1-…/credentials-and-public-evidence/verify-jvto-pages/police-safety.source.json` | `verify-jvto/police-safety/page.tsx` | empty |
| VER-04 | `/verify-jvto/press-recognition` | VERIFIED | – | `1-…/credentials-and-public-evidence/verify-jvto-pages/press-recognition.source.json` | `verify-jvto/press-recognition/page.tsx` | empty |
| VER-05 | `/verify-jvto/history-artifacts` | VERIFIED | – | `1-…/credentials-and-public-evidence/verify-jvto-pages/history-artifacts.source.json` | `verify-jvto/history-artifacts/page.tsx` | empty |

## Jejak per Page_ID

### TG-01 `/travel-guide`

- **L1 Klaim audit.** Klaster /travel-guide, level 1. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Travel Guide (FILE 005 / GUIDE).
  - Pola linking (Tab 2): Hub -> 8 panduan inti TG-02 s/d TG-10; 1 tautan singkat ke /policy (kontrak) & /verify-jvto (bukti)
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/index.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide`. Redirect masuk: `/base-knowledge (src/middleware.ts:243)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, CollectionPage, ItemList, FAQPage. Sel fakta audit: filled; 10 fakta, 6 token diperiksa: 5 ada di sumber L2, 5 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `Sprin/4954/XI/2020`. Dari itu, ada di file lain domain 1: `Sprin/4954/XI/2020`.
- **L7 Label dan status.** VERIFIED.

### TG-02 `/travel-guide/ijen-health-screening`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Travel Guide / IJEN / HEALTH / SCREENING.
  - Pola linking (Tab 2): Spoke TG-02 <-> TG-01; link keluar ke /destinations/ijen-crater, /verify-jvto/legal, & /policy/booking-payment-cancellation; terima 301/canonical dari blog medis
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__ijen-health-screening.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__ijen-health-screening.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/ijen-health-screening`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 12 fakta, 18 token diperiksa: 16 ada di sumber L2, 16 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `1102230032918`, `AHU-0010187.AH.01.01.TAHUN`. Dari itu, ada di file lain domain 1: `1102230032918`, `AHU-0010187.AH.01.01.TAHUN`. Meta title audit "Ijen Health Certificate — BBKSDA Permit & Screening / JVTO": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### TG-03 `/travel-guide/packing-and-fitness`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Travel Guide / PACKING / AND / FITNESS.
  - Pola linking (Tab 2): Spoke TG-03 <-> TG-01; link kontekstual ke TG-02 (skrining medis), TG-05 (musim), & 3 halaman destinasi
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/packing-and-fitness.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__packing-and-fitness.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__packing-and-fitness.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/packing-and-fitness`. Redirect masuk: `/travel-guide/packing-list (next.config.ts:198)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 8 fakta, 5 token diperiksa: 3 ada di sumber L2, 2 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `Sprin/4954/XI/2020`, `QN00001073380217`. Dari itu, ada di file lain domain 1: `Sprin/4954/XI/2020`, `QN00001073380217`. Meta title audit "Packing & Fitness for Bromo, Ijen & Tumpak Sewu / JVTO": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### TG-04 `/travel-guide/weather-and-closures`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Perkuat Konten". Breadcrumb audit: Travel Guide / WEATHER / AND / CLOSURES.
  - Pola linking (Tab 2): Spoke TG-04 <-> TG-01; terima 301 dari TG-12 (#rijik-monthly-closure); link aturan kredit/refund ke POL-02
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/weather-and-closures.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__weather-and-closures.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__weather-and-closures.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/weather-and-closures`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 7 fakta, 6 token diperiksa: 3 ada di sumber L2, 2 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `SE.1658/K2/BIDTEK.1/KSA/9/2024`, `86f9c225`, `IHS-SOP-001`. Dari itu, ada di file lain domain 1: `SE.1658/K2/BIDTEK.1/KSA/9/2024`, `86f9c225`, `IHS-SOP-001`. Meta title audit "Weather, Volcano Alerts & Closures – How JVTO Handles Changes": di sumber L2 ada, di website-output ada.
- **L7 Label dan status.** VERIFIED.

### TG-05 `/travel-guide/best-time-to-visit`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Travel Guide > BEST / TIME / TO / VISIT.
  - Pola linking (Tab 2): Spoke TG-05 <-> TG-01; terima link dari /destinations/mount-bromo; link keluar ke TG-03 & TG-04
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/best-time-to-visit.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__best-time-to-visit.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__best-time-to-visit.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/best-time-to-visit`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 8 fakta, 4 token diperiksa: 4 ada di sumber L2, 3 ada di website-output. Meta title audit "Best Time to Visit Bromo, Ijen & Tumpak Sewu / JVTO": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### TG-06 `/travel-guide/booking-information`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Travel Guide / BOOKING / INFORMATION.
  - Pola linking (Tab 2): Spoke TG-06 <-> TG-01; kotak rujukan resmi ke POL-02 untuk seluruh klausul pembayaran & pembatalan
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/booking-information.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__booking-information.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__booking-information.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/booking-information`. Redirect masuk: `/how-to-book (next.config.ts:217)`, `/how-to-book (src/middleware.ts:241)`, `/payment-information (src/middleware.ts:260)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 8 fakta, 1 token diperiksa: 1 ada di sumber L2, 1 ada di website-output.
- **L7 Label dan status.** VERIFIED.

### TG-07 `/travel-guide/faq`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Travel Guide / FAQ.
  - Pola linking (Tab 2): Hub Q&A TG-07 -> tautan keluar langsung ke SSOT terkait (TG-02 s/d TG-10, POL-01, POL-02, POL-03)
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/faq.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__faq.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__faq.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/faq`. Redirect masuk: `/faq (next.config.ts:211)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled.
- **L7 Label dan status.** VERIFIED.

### TG-08 `/travel-guide/mount-bromo-logistics`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Perkuat Konten". Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Spoke TG-08 <-> TG-01 & /destinations/mount-bromo; link persiapan pakaian ke TG-03
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/mount-bromo-logistics.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__mount-bromo-logistics.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__mount-bromo-logistics.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/mount-bromo-logistics`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, Article. Sel fakta audit: filled.
- **L7 Label dan status.** VERIFIED.

### TG-09 `/travel-guide/tumpak-sewu-logistics`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Perkuat Konten". Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Spoke TG-09 <-> TG-01 & /destinations/tumpak-sewu-waterfall; link perlengkapan basah ke TG-03
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/tumpak-sewu-logistics.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__tumpak-sewu-logistics.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__tumpak-sewu-logistics.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/tumpak-sewu-logistics`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, Article. Sel fakta audit: filled.
- **L7 Label dan status.** VERIFIED.

### TG-10 `/travel-guide/safety-on-tours`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Perkuat Konten". Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Spoke TG-10 <-> TG-01; terima 301 dari TG-11 (#police-escort-groups); link bukti SPRIN ke /verify-jvto/police-safety
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/safety-on-tours.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__safety-on-tours.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__safety-on-tours.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/safety-on-tours`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled.
- **L7 Label dan status.** VERIFIED.

### TG-11 `/travel-guide/police-escort-for-groups`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Konsolidasi/Gabung". Rencana 301 ke `/travel-guide/safety-on-tours#police-escort-groups`. Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Redirect 301 permanen ke /travel-guide/safety-on-tours#police-escort-groups
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/police-escort-for-groups.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__police-escort-for-groups.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__police-escort-for-groups.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/police-escort-for-groups`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage. Sel fakta audit: filled.
- **L7 Label dan status.** MISMATCH.

### TG-12 `/travel-guide/rijik-monthly-closure`

- **L1 Klaim audit.** Klaster /travel-guide, level 2. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Konsolidasi/Gabung". Rencana 301 ke `/travel-guide/weather-and-closures#rijik-monthly-closure`. Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Redirect 301 permanen ke /travel-guide/weather-and-closures#rijik-monthly-closure
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/travel-guide/rijik-monthly-closure.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/travel-guide__rijik-monthly-closure.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/travel-guide__rijik-monthly-closure.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/travel-guide/[slug]/page.tsx` (dynamic-segment)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/travel-guide/rijik-monthly-closure`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 1 fakta, 1 token diperiksa: 1 ada di sumber L2, 1 ada di website-output.
- **L7 Label dan status.** MISMATCH.

### WHY-01 `/why-jvto`

- **L1 Klaim audit.** Klaster /why-jvto, level 1. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: 004 Home > Why JVTO (FILE 004 / WHY JVTO).
  - Pola linking (Tab 2): Hub WHY-01 -> 4 sub-halaman inti (WHY-02, WHY-03, WHY-04, WHY-05, WHY-06) + CTA ke /verify-jvto & /tours
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/index.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/why-jvto.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/why-jvto.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/why-jvto/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/why-jvto`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 12 fakta, 7 token diperiksa: 3 ada di sumber L2, 3 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `Sprin/4954/XI/2020`, `a68a0ac0`, `206`, `95/5`. Dari itu, ada di file lain domain 1: `Sprin/4954/XI/2020`, `a68a0ac0`, `206`. Tidak ada di domain 1: `95/5`.
- **L7 Label dan status.** VERIFIED.

### WHY-02 `/why-jvto/the-jvto-difference`

- **L1 Klaim audit.** Klaster /why-jvto, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Home > Why JVTO > The JVTO Difference (FILE 004A).
  - Pola linking (Tab 2): Spoke WHY-02 <-> WHY-01; link bukti ke /verify-jvto, inklusi ke POL-03, medis ke TG-02
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/the-jvto-difference.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/why-jvto__the-jvto-difference.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/why-jvto__the-jvto-difference.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/why-jvto/the-jvto-difference/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/why-jvto/the-jvto-difference`. Redirect masuk: `/why-jvto/safety-leadership (next.config.ts:156)`, `/what-set-us-apart (src/middleware.ts:242)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 4 fakta, 2 token diperiksa: 0 ada di sumber L2, 0 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `1102230032918`, `AHU-0010187`. Dari itu, ada di file lain domain 1: `1102230032918`, `AHU-0010187`.
- **L7 Label dan status.** VERIFIED.

### WHY-03 `/why-jvto/reviews`

- **L1 Klaim audit.** Klaster /why-jvto, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Home > Why JVTO > Reviews.
  - Pola linking (Tab 2): Spoke WHY-03 <-> WHY-01; link ke WHY-05 (kru bernama), /verify-jvto, & 3 profil ulasan eksternal
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/reviews.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/why-jvto__reviews.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/why-jvto__reviews.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/why-jvto/reviews/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/why-jvto/reviews`. Redirect masuk: `/why-jvto/guest-voices-reviews (next.config.ts:143)`, `/reviews (next.config.ts:212)`, `/reviews (src/middleware.ts:231)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage, ItemList. Sel fakta audit: filled; 8 fakta, 8 token diperiksa: 0 ada di sumber L2, 0 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `2026-11-09`, `206`, `2026-11-17`, `95/5`, `2026-04-22`, `256`, `1102230032918`, `Sprin/4954/XI/2020`. Dari itu, ada di file lain domain 1: `2026-11-09`, `206`, `2026-11-17`, `2026-04-22`, `256`, `1102230032918`, `Sprin/4954/XI/2020`. Tidak ada di domain 1: `95/5`. Meta title audit "Guest Reviews – Independent Voices on JVTO Tours / JVTO": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### WHY-03A `/why-jvto/reviews/[id]`

- **L1 Klaim audit.** Klaster /why-jvto, level 3. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Konsolidasi/Gabung". Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Konsolidasi sinyal otoritas (canonical/noindex) menuju /why-jvto/reviews
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json`
- **L3 Keluaran ekosistem.** 271 rute keluarga ini di `route-output-index.json`; contoh `–`
- **L4 Rute web.** `src/app/(website)/why-jvto/reviews/[id]/page.tsx` (dynamic-family)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: 271 URL, HTTP 200.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, Review. Sel fakta audit: filled; 2 fakta, 4 token diperiksa: 2 ada di sumber L2, 0 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `reviews/63`, `reviews/374`. Tidak ada di domain 1: `reviews/63`, `reviews/374`.
- **L7 Label dan status.** VERIFIED.

### WHY-04 `/why-jvto/our-story`

- **L1 Klaim audit.** Klaster /why-jvto, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Home > Why JVTO > Our Story (FILE 004C).
  - Pola linking (Tab 2): Spoke WHY-04 <-> WHY-01; link artefak ke /verify-jvto/history-artifacts, legal ke /verify-jvto/legal, tim ke WHY-05
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/our-story.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/why-jvto__our-story.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/why-jvto__our-story.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/why-jvto/our-story/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/why-jvto/our-story`. Redirect masuk: `/why-jvto/history-roots (next.config.ts:150)`, `/about (next.config.ts:210)`, `/about (src/middleware.ts:232)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 7 fakta, 12 token diperiksa: 10 ada di sumber L2, 10 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `4/10`, `987-3-7701-7881-0`. Dari itu, ada di file lain domain 1: `4/10`. Tidak ada di domain 1: `987-3-7701-7881-0`. Meta title audit "Our Story – JVTO History & Roots Since 2015 / JVTO": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### WHY-05 `/why-jvto/our-team`

- **L1 Klaim audit.** Klaster /why-jvto, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Home > Why JVTO > Our Team (FILE 004D).
  - Pola linking (Tab 2): Spoke WHY-05 <-> WHY-01; link verifikasi SIP ke SatuSehat, ulasan ke WHY-03, kebijakan inklusi ke POL-03
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/our-team.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/why-jvto__our-team.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/why-jvto__our-team.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/why-jvto/our-team/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/why-jvto/our-team`. Redirect masuk: `/why-jvto/local-team-operations (next.config.ts:163)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, CollectionPage, ItemList, FAQPage. Sel fakta audit: filled; 8 fakta, 4 token diperiksa: 4 ada di sumber L2, 4 ada di website-output. Meta title audit "Our Team – Local East Java Guides & Drivers / JVTO": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### WHY-05A `/why-jvto/our-team/[nama]`

- **L1 Klaim audit.** Klaster /why-jvto, level 3. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Konsolidasi/Gabung". Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Konsolidasi atau tautan dua arah ketat dengan /why-jvto/our-team & /why-jvto/reviews
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/our-team-anjas.source.json`, `1-knowledge-and-evidence-core/why-jvto/our-team-boy.source.json`, `1-knowledge-and-evidence-core/why-jvto/our-team-fauzi.source.json`, `1-knowledge-and-evidence-core/people-and-crew/people.json` dan 8 file lain
- **L3 Keluaran ekosistem.** 11 rute keluarga ini di `route-output-index.json`; contoh `5-experience-engine/public-website/pages/why-jvto__our-team__anjas.website-output.json`
- **L4 Rute web.** `src/app/(website)/why-jvto/our-team/[slug]/page.tsx` (dynamic-family)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: 11 URL, HTTP 200.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, ProfilePage, Person, Review. Sel fakta audit: filled.
- **L7 Label dan status.** VERIFIED.

### WHY-06 `/why-jvto/community-standards`

- **L1 Klaim audit.** Klaster /why-jvto, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Home > Why JVTO > Community Standards.
  - Pola linking (Tab 2): Spoke WHY-06 <-> WHY-01; ganti blok kebijakan dengan 1 tautan singkat ke /policy
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/why-jvto/community-standards.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/why-jvto__community-standards.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/why-jvto__community-standards.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/why-jvto/community-standards/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/why-jvto/community-standards`. Redirect masuk: `/why-jvto/partners-verification (next.config.ts:169)`, `/why-jvto/partners-verification/hpwki (next.config.ts:175)`, `/why-jvto/partners-verification/indecon (next.config.ts:180)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: filled; 7 fakta, 3 token diperiksa: 3 ada di sumber L2, 3 ada di website-output.
- **L7 Label dan status.** VERIFIED.

### WHY-07 `/why-jvto/proof-transparency`

- **L1 Klaim audit.** Klaster /why-jvto, level 2. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Konsolidasi/Gabung". Rencana 301 ke `/verify-jvto`. Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Redirect 301 permanen ke /verify-jvto
- **L2 Sumber ekosistem.** Tidak ada `*.source.json` dengan rute ini.
- **L3 Keluaran ekosistem.** Tidak ada entri di `route-output-index.json`.
- **L4 Rute web.** `src/app/(website)/why-jvto/[slug]/page.tsx` (dynamic-segment); hanya tercapai bila redirect di L5 tidak ada
- **L5 Redirect dan status live.** `/why-jvto/proof-transparency` → `/verify-jvto` di `next.config.ts:192` Crawl: tidak ada di crawl sitemap.
- **L6 Fakta dan JSON-LD.** Tipe schema: tidak ada schema-output. Sel fakta audit: filled.
- **L7 Label dan status.** OBSOLETE [L2_MISSING] [L3_REDIRECTED].

### POL-01 `/policy`

- **L1 Klaim audit.** Klaster Policies, level 1. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Policies (FILE 006 / POLICY).
  - Pola linking (Tab 2): Hub POL-01 -> 3 kebijakan mengikat (POL-02, POL-03, POL-04) + 1 rujukan ke TG-06 (tingkat ke-5)
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/policies/index.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/policy.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/policy.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/policy/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/policy`. Redirect masuk: `/terms-and-condition (next.config.ts:218)`, `/terms-and-conditions (src/middleware.ts:264)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, CollectionPage. Sel fakta audit: filled; 7 fakta, 4 token diperiksa: 4 ada di sumber L2, 4 ada di website-output. Meta title audit "Legal & Transparency - Java Volcano Tour Operator": di sumber L2 tidak ada, di website-output tidak ada.
- **L7 Label dan status.** VERIFIED.

### POL-02 `/policy/booking-payment-cancellation`

- **L1 Klaim audit.** Klaster Policies, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Policies > Booking, Payment & Cancellation.
  - Pola linking (Tab 2): Spoke POL-02 <-> POL-01; link alur teknis/penjemputan ke TG-06 & kondisi penutupan ke TG-04
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/policies/booking-payment-cancellation.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/policy__booking-payment-cancellation.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/policy__booking-payment-cancellation.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/policy/booking-payment-cancellation/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/policy/booking-payment-cancellation`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage. Sel fakta audit: filled; 8 fakta, 3 token diperiksa: 3 ada di sumber L2, 3 ada di website-output.
- **L7 Label dan status.** VERIFIED.

### POL-03 `/policy/inclusions-exclusions`

- **L1 Klaim audit.** Klaster Policies, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pisahkan". Breadcrumb audit: Policies > Inclusions & Exclusions.
  - Pola linking (Tab 2): Spoke POL-03 <-> POL-01; link profil kru ke WHY-05 & legalitas ke /verify-jvto/legal
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/policies/inclusions-exclusions.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/policy__inclusions-exclusions.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/policy__inclusions-exclusions.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/policy/inclusions-exclusions/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/policy/inclusions-exclusions`. Redirect masuk: `/all-inclusive (next.config.ts:213)`, `/all-inclusive (src/middleware.ts:261)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage. Sel fakta audit: filled; 10 fakta, 2 token diperiksa: 1 ada di sumber L2, 1 ada di website-output. Token yang tidak ada di file halaman maupun keluarannya: `IHS-SOP-001`. Dari itu, ada di file lain domain 1: `IHS-SOP-001`.
- **L7 Label dan status.** VERIFIED.

### POL-04 `/policy/privacy`

- **L1 Klaim audit.** Klaster Policies, level 2. Status_SSOT: "Ya - Pusat Utama". Rekomendasi_Migrasi: "Pertahankan". Breadcrumb audit: Policies > Privacy Policy.
  - Pola linking (Tab 2): Spoke POL-04 <-> POL-01; terima Redirect 301 dari POL-05 (/privacy-policy)
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/policies/privacy.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/policy__privacy.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/policy__privacy.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/policy/privacy/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/policy/privacy`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage. Sel fakta audit: filled; 4 fakta, 1 token diperiksa: 1 ada di sumber L2, 1 ada di website-output.
- **L7 Label dan status.** VERIFIED.

### POL-05 `/privacy-policy`

- **L1 Klaim audit.** Klaster Policies, level 1. Status_SSOT: "Tidak - Hanya Ringkasan". Rekomendasi_Migrasi: "Konsolidasi/Gabung". Rencana 301 ke `/policy/privacy`. Breadcrumb audit: [BUTUH_INPUT_DATA].
  - Pola linking (Tab 2): Redirect 301 permanen ke /policy/privacy
- **L2 Sumber ekosistem.** Tidak ada `*.source.json` dengan rute ini.
- **L3 Keluaran ekosistem.** Tidak ada entri di `route-output-index.json`.
- **L4 Rute web.** Tidak ada `page.tsx` yang melayani slug ini.
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: tidak ada di crawl sitemap.
- **L6 Fakta dan JSON-LD.** Tipe schema: tidak ada schema-output. Sel fakta audit: filled.
- **L7 Label dan status.** OBSOLETE [L1_ONLY].

### VER-01 `/verify-jvto`

- **L1 Klaim audit.** Klaster /verify-jvto, level 1. Status_SSOT: "not in audit". Rekomendasi_Migrasi: "not in audit". Breadcrumb audit: –.
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/verify-jvto.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/verify-jvto.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/verify-jvto/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/verify-jvto`. Redirect masuk: `/why-jvto/proof-transparency (next.config.ts:192)`, `/trust (next.config.ts:229)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: empty.
- **L7 Label dan status.** VERIFIED.

### VER-02 `/verify-jvto/legal`

- **L1 Klaim audit.** Klaster /verify-jvto, level 2. Status_SSOT: "not in audit". Rekomendasi_Migrasi: "not in audit". Breadcrumb audit: –.
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/legal.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/verify-jvto__legal.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/verify-jvto__legal.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/verify-jvto/legal/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/verify-jvto/legal`. Redirect masuk: `/why-jvto/proof-transparency/legal (src/middleware.ts:248)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: empty.
- **L7 Label dan status.** VERIFIED.

### VER-03 `/verify-jvto/police-safety`

- **L1 Klaim audit.** Klaster /verify-jvto, level 2. Status_SSOT: "not in audit". Rekomendasi_Migrasi: "not in audit". Breadcrumb audit: –.
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/police-safety.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/verify-jvto__police-safety.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/verify-jvto__police-safety.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/verify-jvto/police-safety/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/verify-jvto/police-safety`. Redirect masuk: `/why-jvto/proof-transparency/police-safety (src/middleware.ts:251)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, GovernmentService, WebPage, FAQPage. Sel fakta audit: empty.
- **L7 Label dan status.** VERIFIED.

### VER-04 `/verify-jvto/press-recognition`

- **L1 Klaim audit.** Klaster /verify-jvto, level 2. Status_SSOT: "not in audit". Rekomendasi_Migrasi: "not in audit". Breadcrumb audit: –.
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/press-recognition.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/verify-jvto__press-recognition.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/verify-jvto__press-recognition.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/verify-jvto/press-recognition/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/verify-jvto/press-recognition`. Redirect masuk: `/why-jvto/press-recognition (src/middleware.ts:255)`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: empty.
- **L7 Label dan status.** VERIFIED.

### VER-05 `/verify-jvto/history-artifacts`

- **L1 Klaim audit.** Klaster /verify-jvto, level 2. Status_SSOT: "not in audit". Rekomendasi_Migrasi: "not in audit". Breadcrumb audit: –.
- **L2 Sumber ekosistem.** `1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/history-artifacts.source.json`
- **L3 Keluaran ekosistem.** `5-experience-engine/public-website/pages/verify-jvto__history-artifacts.website-output.json` (ada: ya), `5-experience-engine/json-ld/pages/verify-jvto__history-artifacts.schema-output.json` (ada: ya)
- **L4 Rute web.** `src/app/(website)/verify-jvto/history-artifacts/page.tsx` (static-folder)
- **L5 Redirect dan status live.** Tidak ada aturan redirect dengan slug ini sebagai sumber. Crawl: HTTP 200, canonical `https://javavolcano-touroperator.com/verify-jvto/history-artifacts`.
- **L6 Fakta dan JSON-LD.** Tipe schema: Organization, TravelAgency, LocalBusiness, WebPage, FAQPage. Sel fakta audit: empty.
- **L7 Label dan status.** VERIFIED.
