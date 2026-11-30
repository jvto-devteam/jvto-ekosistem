# Handoff 2026-11-30: Wave 2 part B live

Read first: `state/handoff-2026-11-30-wave2-core-done.md` and the master plan.

## Live (ekosistem #53 deploy run 339, web #215 deploy 4865b19)

| Item | Live measure |
|---|---|
| Guide edges: `page.notHere` + `page.applicableTours` (from `meta.appliesTo` via destinationModules), labels on the hub `headings.guideEdges` | health screening 13 tours / 4 pointers, Rijik 13/3, Bromo logistics 16/3, Tumpak Sewu logistics 7/3, faq 0/8; control /policy 0/0 |
| verify-live-parity now covers pillar answerFirst + block questions, /id/ pillars, guide edges | before 51/63 (`wave2b-before-parity-2026-11-30.txt`), after 62/63, only /contact allowed (`wave2b-after-parity-2026-11-30.txt`) |
| Validators in `test:schema`: answer-block-claim-refs, link-graph, i18n-source-hash; `check:single-home --cross-family` | CI green; NO_CLAIM 14, link-graph gaps 7, cross-family 3 (all shrink-only) |
| `field-observations/observations.json` (empty) + schema | firstHand blocks need a record |
| web `publicRouteContract` family `destination-detail-id` | validate:public-routes 357 routes, 0 violations |

Run 339 is red only at the last step (live text check), by construction: it expected the web change that deploys after it. Deploy, PM2 and revalidation steps were green; the next main push re-runs the check, which now passes.

## Open

- `_sourceHash` stamped on the current ID text without a line-by-line re-check of the translations.
- Wave 3: 7 guides without a destination edge, 3 cross-family duplicates, 14 NO_CLAIM blocks, Madakaripura/Papuma answer blocks, blocker model.
- Owner-gated (unchanged): `freshness.reviewedBy` deletion, TTD feed regeneration, all-inclusive blocker rule.
