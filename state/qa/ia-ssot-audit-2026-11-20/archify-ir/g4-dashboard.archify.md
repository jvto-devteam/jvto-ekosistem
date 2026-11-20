# Where do the 26 audited pages stand across audit, ekosistem and web? {#page-id-dashboard}

Of the 26 Page_ID in the audit workbook, **22 match both repos as written**, 2 are served although the audit plans a redirect. 2 are no longer served as pages. The layer trace of 20 Nov 2026 left these statuses unchanged.

- Each status compares the audit row with the files in the two local checkouts. It does not say which side is right.
- A page counts as present when it has an ekosistem source, a route index entry and a `page.tsx` that serves its slug.
- TG-11 and TG-12 are served by the dynamic travel-guide page. No redirect rule names them.
- WHY-07 is redirected in `next.config.ts`. POL-05 has no page and no redirect rule.

@answer scope="jvto-ekosistem 94c3553c · jvto-web 5aec52a4 (local branch, not live) · crawl of 19 Nov 2026"
@meta locale=en

## How is a badge decided? {#badge-rules}

| Badge | Shown when |
| --- | --- |
| VERIFIED | Source, index entry and page are present, and the audit plans no redirect |
| MISMATCH | The page is present and served, and the audit row records a planned redirect that is not in the code |
| OBSOLETE | The slug is redirected, or exists in neither repo |
| UNVERIFIED | None of the above could be measured |
| L1_ONLY | In the audit only: no source, no index entry, no page, no redirect |
| L2_MISSING | No ekosistem source file carries this route |
| L3_MISSING | No `page.tsx` serves the slug and no redirect exists |
| L3_REDIRECTED | A redirect rule has this slug as its source |
| EXTERNAL | The target is outside both repos |

## TG-01: /travel-guide {#tg-01}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/travel-guide/index.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | CollectionPage, ItemList, FAQPage |

## TG-02: /travel-guide/ijen-health-screening {#tg-02}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/travel-guide/ijen-health-screening.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-03: /travel-guide/packing-and-fitness {#tg-03}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/travel-guide/packing-and-fitness.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-04: /travel-guide/weather-and-closures {#tg-04}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Perkuat Konten |
| Ekosistem source | `1-…/travel-guide/weather-and-closures.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-05: /travel-guide/best-time-to-visit {#tg-05}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/travel-guide/best-time-to-visit.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-06: /travel-guide/booking-information {#tg-06}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Pisahkan |
| Ekosistem source | `1-…/travel-guide/booking-information.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-07: /travel-guide/faq {#tg-07}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Pisahkan |
| Ekosistem source | `1-…/travel-guide/faq.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-08: /travel-guide/mount-bromo-logistics {#tg-08}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Perkuat Konten |
| Ekosistem source | `1-…/travel-guide/mount-bromo-logistics.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, Article |

## TG-09: /travel-guide/tumpak-sewu-logistics {#tg-09}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Perkuat Konten |
| Ekosistem source | `1-…/travel-guide/tumpak-sewu-logistics.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, Article |

## TG-10: /travel-guide/safety-on-tours {#tg-10}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Perkuat Konten |
| Ekosistem source | `1-…/travel-guide/safety-on-tours.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## TG-11: /travel-guide/police-escort-for-groups {#tg-11}

| Badge | Value |
| --- | --- |
| Status | {caution:MISMATCH} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Konsolidasi/Gabung; planned 301 to `/travel-guide/safety-on-tours#police-escort-groups` |
| Ekosistem source | `1-…/travel-guide/police-escort-for-groups.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage |

## TG-12: /travel-guide/rijik-monthly-closure {#tg-12}

| Badge | Value |
| --- | --- |
| Status | {caution:MISMATCH} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Konsolidasi/Gabung; planned 301 to `/travel-guide/weather-and-closures#rijik-monthly-closure` |
| Ekosistem source | `1-…/travel-guide/rijik-monthly-closure.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `travel-guide/[slug]/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## WHY-01: /why-jvto {#why-01}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/why-jvto/index.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `why-jvto/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## WHY-02: /why-jvto/the-jvto-difference {#why-02}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/why-jvto/the-jvto-difference.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `why-jvto/the-jvto-difference/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## WHY-03: /why-jvto/reviews {#why-03}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/why-jvto/reviews.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `why-jvto/reviews/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage, ItemList |

## WHY-03A: /why-jvto/reviews/(id) {#why-03a}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Konsolidasi/Gabung |
| Ekosistem source | `1-…/credentials-and-public-evidence/reviews.json` |
| Ekosistem output | 271 routes in the index |
| Web route | `why-jvto/reviews/[id]/page.tsx` |
| Crawl 19 Nov | 271 URLs, HTTP 200 |
| JSON-LD types | Review |

## WHY-04: /why-jvto/our-story {#why-04}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/why-jvto/our-story.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `why-jvto/our-story/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## WHY-05: /why-jvto/our-team {#why-05}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/why-jvto/our-team.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `why-jvto/our-team/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, CollectionPage, ItemList, FAQPage |

## WHY-05A: /why-jvto/our-team/(nama) {#why-05a}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Konsolidasi/Gabung |
| Ekosistem source | `1-…/why-jvto/our-team-anjas.source.json` and 10 more |
| Ekosistem output | 11 routes in the index |
| Web route | `why-jvto/our-team/[slug]/page.tsx` |
| Crawl 19 Nov | 11 URLs, HTTP 200 |
| JSON-LD types | ProfilePage, Person, Review |

## WHY-06: /why-jvto/community-standards {#why-06}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/why-jvto/community-standards.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `why-jvto/community-standards/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage, FAQPage |

## WHY-07: /why-jvto/proof-transparency {#why-07}

| Badge | Value |
| --- | --- |
| Status | {bad:OBSOLETE} |
| L1_ONLY | no |
| L2_MISSING | {bad:yes} |
| L3_MISSING | no |
| L3_REDIRECTED | {bad:yes} |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Konsolidasi/Gabung; planned 301 to `/verify-jvto` |
| Ekosistem source | none found |
| Ekosistem output | no index entry |
| Web route | redirect to `/verify-jvto` at `next.config.ts:192` |
| Crawl 19 Nov | not in the sitemap crawl |
| JSON-LD types | no schema-output |

## POL-01: /policy {#pol-01}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/policies/index.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `policy/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | CollectionPage |

## POL-02: /policy/booking-payment-cancellation {#pol-02}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/policies/booking-payment-cancellation.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `policy/booking-payment-cancellation/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage |

## POL-03: /policy/inclusions-exclusions {#pol-03}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pisahkan |
| Ekosistem source | `1-…/policies/inclusions-exclusions.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `policy/inclusions-exclusions/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage |

## POL-04: /policy/privacy {#pol-04}

| Badge | Value |
| --- | --- |
| Status | {good:VERIFIED} |
| L1_ONLY | no |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Ya - Pusat Utama; Pertahankan |
| Ekosistem source | `1-…/policies/privacy.source.json` |
| Ekosistem output | index entry, website-output and schema-output present |
| Web route | `policy/privacy/page.tsx` |
| Crawl 19 Nov | HTTP 200 |
| JSON-LD types | WebPage |

## POL-05: /privacy-policy {#pol-05}

| Badge | Value |
| --- | --- |
| Status | {bad:OBSOLETE} |
| L1_ONLY | {bad:yes} |
| L2_MISSING | no |
| L3_MISSING | no |
| L3_REDIRECTED | no |
| EXTERNAL | no |

@facts
| Audit row | Tidak - Hanya Ringkasan; Konsolidasi/Gabung; planned 301 to `/policy/privacy` |
| Ekosistem source | none found |
| Ekosistem output | no index entry |
| Web route | no page.tsx |
| Crawl 19 Nov | not in the sitemap crawl |
| JSON-LD types | no schema-output |
