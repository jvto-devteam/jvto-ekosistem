# Handoff 2026-11-30: Wave 2 core live, part B next

Read first: `state/handoff-2026-11-30-wave1-done.md` (Wave 1 + the full Wave 2 list) and the master plan.

## Wave 2 core: live and verified (2026-11-30, ekosistem #52 deploy run 338, web #214)

| Item | Live measure |
|---|---|
| Destination pillar JSON-LD built in ekosistem (`scripts/generate-destination-schema.mjs`), 5 routes in route-output-index.json, deploy gate 49 -> 54 (owner approved) | 5/5 pillars: same node set as before (10/10/8/8/8). Only planned changes: `hasPart` without question names, `TouristDestination` without the copied description (both ekosistem-only, so they prove the graph is served from ekosistem) |
| Web builder retired (`buildDestinationsSchemas.ts` keeps only the /id/ FAQ builder); hub items reference `#attraction` | hub: only `mainEntity` changed; /id/ x3 and control /policy unchanged |
| `people.json` `contentReviews` (owner OD-F: Dr. Ahmad Irwandanu, 2026-11-19); `reviewedBy` and every reviewer line come only from it | Ijen pillar: 6 "Medically reviewed by" lines; other pillars 0; guides keep reviewedBy; blog shows no reviewer |
| Sitemap `x-default` on destination alternates | 6 entries |
| STR 2031 date attributed to the SIP document (5 sources) | llms.txt line updated |
| verify:live --sitemap 86/86 (39 old title-length warnings); verify-live-parity 59/60 (/contact allowed) | — |

Evidence: `state/qa/wave2-before-2026-11-30.json`, `state/qa/wave2-after-2026-11-30.json`.

## Wave 2 part B (next)

claimRefs validator; `queryOwner` + `check-single-home --cross-family`; field-observation schema (empty); guide renders
`meta.scope.notHere` + `related` + applicable PDPs; link-graph validator; i18n `_sourceHash`; `/id/` family in web
`publicRouteContract.ts`; `verify-live-parity` covering destination detail + /id/.

## Open

- `freshness.reviewedBy: "agung-sambuko"` in 3 destination sources: internal, not published; deleting it needs the owner.
- Still owner-gated from Wave 1: regenerate the Google Things-to-Do feed; the all-inclusive blocker rule (Wave 3).
- `/id/destinations/*` graph stays web-built until Wave 4 decides whether /id/ enters route-output-index.json.
