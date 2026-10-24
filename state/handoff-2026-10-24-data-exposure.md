# Handoff 2026-10-24: data exposure registry (stored = shown)

Result: every JSON file in cores 1-4 and every key of the tour contract, destination content and people.json has one status in `5-experience-engine/contracts/data-exposure-registry.json`. Live since EKO `a9c417e1` and WEB `68c6379f`. Parity 61/62 (the one is `/contact`, allowed with a reason), `check:live-jsonld` 331 pages, 0 violations, JSON-LD bytes unchanged.

## How it works
- Statuses: `shown` (+ proof), `internal` (+ reason: money, personal, channel, process, business-metric), `derived-of` (+ source), `to-show` (+ slot described in `state/goals.json` item `data-exposure-to-show`).
- `scripts/test/data-exposure-registry.test.mjs` (in `test:schema`): a new file or key without a status fails; stale rules fail; every slot must be in goals.json; strings that exist only in money/personal files must not reach public-website, json-ld, knowledge-feed or llms.txt.
- `npm run report:exposure` prints counts and the to-show list. It may only shrink.
- Edit the registry JSON directly. (The scratch generator is gone and not needed.)
- `scripts/verify-live-parity.mjs` now also checks tour booking terms, destination practical facts and the time-zone guide section on the live pages.

## Shown this session
- Tours: `TourBookingTerms` (pickup/drop-off cities, lead time, deposit, health screening, cancellation link, traveler requirements, coordination note). Labels in `tour-detail-copy.json` `bookingTerms`.
- Destinations: `DestinationPractical` (risks + mitigation, guide required, weather, rainfall, communities, trail start). Labels in `destinations/index.source.json` `detailCopy.practical`.
- `travel-guide/booking-information`: section `time-zones-java-and-bali` (from `timezone-rules.json`).

## Open (report:exposure: 28 files + 5 keys)
- HELD for the owner: `ijen-incidents.json` totals (7 reported, 5 verified, no names). Owner pre-decided totals only; the wording on the Ijen pages is still his call.
- Tours: add-ons, cancellation-and-credit, health-requirements-by-product, inclusions baseline, luggage/pax, group-discount-foc (compare with the typed FOC DefinedTerm prose).
- Destinations: route graph/geotag indexes (8), destination-activity-profiles, destinations-master.
- Ops: guest-meeting-protocol (protocols_by_location), road-situation-profiles, activities/meal logic.
- People: openItems, crewCredentialSlots, google-review-evidence, country-pax-summary (needs owner wording), relationshipNote.
- Consumers outside the two repos: searched chatbot-web-jvto, JVTO_Scheduling, JVTO BRAIN, TOUR BRAIN (none read these files); the ops MCP server's location was not found, so "no reader" means no reader in EKO/WEB/those four folders.

## Traps found
- Exact-string matching says "not shown" for text that is translated or paraphrased (SOP ranges, screening workflow, closure rules were already live in English). Check a key phrase on the live page before moving a file to to-show.
- Pushing EKO first turns its last CI step red when the new text depends on a WEB change: the parity gate fetches live pages. Deploy WEB, then `gh run rerun <id> --failed` on EKO. Decide whether to change the order or give the gate a grace period.
- Local web dev: `.env` points at production EKO. Run with `JVTO_EKOSYSTEM_CONTENT_BASE_URL=""` and `JVTO_EKOSYSTEM_CONTENT_ROOT=D:/jvto-ekosistem`, then re-run `render:web-content` after editing a source.
- `JSON.stringify` of a source can re-indent inline objects (tour-detail-copy.json changed 58 lines for a 20-line add). Content is identical.
- Deploy WEB flakes with `SSH timeout :22`: `gh run rerun`.

## Next
1. Owner: approve incident-totals wording, then add it to the Ijen screening page and flip the registry entry.
2. Next wave by impact: tours rule folders, then ops/people leftovers above.
3. Re-measure AI visibility (`state/ai-visibility/README.md`) 4-8 weeks after 2026-10-24.
