# Handoff 2026-11-30: Master plan Wave 1 live, Wave 2 next

Read first: master plan `JVTO_MASTER_EXECUTION_PLAN_2026-11-30.md` (session copy outside the repo; the wave list
below is the part that matters) and research `JVTO_DEEP_RESEARCH_DESTINATION_GUIDE_TOUR_2026-11-30.md`.
Owner decisions locked 2026-11-30: destination-detail schema moves to ekosistem (OD-D); travel-guide text falls
under `copy-authored-in-ekosistem` (OD-A); pillar shows all exact-match tours with an explicit sort (OD-B).

## Wave 1: live and verified (2026-11-30)

| Item | Live measure | PRs |
|---|---|---|
| Pillar tours by `pdpModule.id` <-> contract `destinationModules`, sorted (fewest modules, shorter, cheaper, slug) | 5/5 pillars same tour set as before (13/16/10/8/8 links) | eko #50, web #213 |
| PDP deposit = checkout = policy (14-day rule) | unit test 6/7/13/14/15 days; `TourDetail.tsx` has no own rule | web #213 |
| PDP closure calendar reads `4-operations-core/closure-and-plan-b/departure-closures.json` | `BLOCKED_RANGES` gone | web #213 |
| PDP "Destinations on this tour" | 17/17 PDPs link to every existing pillar | eko #50, web #213 |
| Hub payment copy from `hubSharedCopy` (no "or confirmed WhatsApp"; 14-day rule) | both hubs | eko #50, web #213 |
| Contract `public_policy_ref` fixed + `contract-refs-resolve.test.mjs` | test in `test:schema` | eko #50 |
| Deploy probe host `ekosistem.jvto.me` (old host has no DNS since 2026-11-30) | deploy run 337 green | eko #51 |
| verify:live --sitemap | 86/86 pass | — |

Evidence: `state/qa/wave1-before-2026-11-30.json`, `state/qa/wave1-after-2026-11-30.json`.

## Open from Wave 1

- **Owner word:** regenerate `5-experience-engine/partner-feed/google-things-to-do.feed-output.json` (transform now
  reads the PDP `#tour` rating, 10/17 tours; Google reads the feed).
- **Owner decision:** "All-inclusive" in 12 contract descriptions follows decision `all-inclusive-no-entry-prices-in-copy`;
  the generated blocker `CONFLICT-ALL-INCLUSIVE` (`scripts/lib/tour-pdp-fields.mjs:170-180`) contradicts it. Recommended:
  keep the text, change the blocker rule (Wave 3).
- PRs eko #52 and web #214 carry only evidence/STATUS: merge together with the Wave 2 push, not alone.

## Wave 2 (next): Ijen vertical slice + destination schema to ekosistem

1. `scripts/generate-destination-schema.mjs` (pattern of `generate-tourist-trip-schema.mjs`, called from
   `render-web-content-sources.mjs`) builds the graph web builds today in `buildDestinationsSchemas.ts` and
   `destinations/[slug]/page.tsx:200-352`: WebPage, `["TouristAttraction", schema_json.@type]` + geo/sameAs,
   TouristDestination, ItemList `#tours-including` (same sort as web `toursByDestination.ts`), FAQPage + `hasPart`,
   `/id/` graph. Only the PVMBG `#status` node stays runtime in web. +5 routes in `route-output-index.json` ->
   `deploy-vps.yml:175` 49 -> 54 (**workflow change: owner approval**).
2. Web destination pages consume the ekosistem graph via `PageJsonLdCombined`; retire `buildDestinationsSchemas.ts`
   detail builder, `extractDestinationNodes`, the hub's duplicate `#attraction` definition (`builders.ts:436-448`).
3. `people.json` `contentReviews[]` + test: every emitted `reviewedBy` needs an entry. Without OD-F (doctor confirms
   reviewing ijen-health-screening, packing-and-fitness, Ijen health blocks, with date) `reviewedBy` is withdrawn.
4. Authority strip on pillars from `people.json`; `claimRefs` validator; `queryOwner` + cross-family single-home;
   field-observation schema (empty); guide renders `meta.scope.notHere` + `related` + applicable PDPs;
   link-graph validator; i18n `_sourceHash`; `/id/` in `publicRouteContract.ts`; sitemap `x-default`.

Rules that held in Wave 1: ekosistem first, then web, never close together; save production "before" numbers before
merge; DONE only from the live sweep; frozen files need `scripts/frozen-exceptions.json` entries (web).
