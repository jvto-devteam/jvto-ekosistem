# Handoff 2026-11-30: Wave 3 part 1 live

Read first: `state/handoff-2026-11-30-wave2b-done.md` and the master plan.

## Live (ekosistem #55 deploy #341, web #216 deploy 781226a)

Before/after on production: `state/qa/wave3-before-2026-11-30.json` vs `state/qa/wave3-after-2026-11-30.json`.

| Item | Before | After (live) |
|---|---|---|
| Madakaripura answer blocks / legacy accordion / FAQPage questions | 0 / yes / 15 | 20 / no / 20 |
| Papuma | 0 / yes / 15 | 19 / no / 19 |
| Tumpak Sewu blocks | 18 | 19 |
| Guides with related destination links (7 targeted) | 0 | 7 (best-time 3, booking 1, faq 3, police 2, rijik 1, safety 1, weather 4) |
| PDP FAQPage questions (3 sampled; 17/17 +7 derived) | 9 / 14 / 11 | 16 / 21 / 18 |
| 6D5N Day 4 title | Tumpak Sewu and Transfer Toward the Bromo Side | Bromo Sunrise and Continue to Malang |
| Control /policy | unchanged | unchanged |

Sweeps after deploy: validate:tour-faq-parity 18/18, verify-live-parity 62/63 (/contact allowed), verify:live --sitemap 86/86 (39 old title warnings).

Data: legacy destination faqs[] deleted (owner, 75 Q&A); freshness.reviewedBy deleted (B3); publicationBlockers 45 -> 33 (A 12 -> 0); Things-to-Do feed: 10/17 rated, no cash-refund promise, stops in visit order; ID overlays re-checked (B5). Decisions recorded in goals.json (B2-B5).

## Open

- Owner: if the Things-to-Do feed was ever uploaded by hand to Google, re-upload 5-experience-engine/partner-feed/google-things-to-do.feed-output.json (the old one promised a 100% refund).
- Owner: package-pricing-matrix.json note says prices exclude destination entrance tickets, against decision all-inclusive-no-entry-prices-in-copy.
- Owner data contradictions (not edited): Madakaripura trek 45 min vs 20-30 min, footwear provided vs bring, ~3 h vs 2 h to Surabaya, coordinates ~10 km apart; Papuma best season April vs May, rock type; Tumpak Sewu start time; Bali Papuma 4D3N ferry direction.
- Owner input: hotel status per product + SLA (blockers H 16, S 17), future closure dates, field photos, crew visit records.
- Tumpak Sewu 19 blocks (target 20).
- Wave 3 part 2: Bromo/Tumpak authority strip, spine FAQ "all-inclusive price" wording (owner), Wave 4 locale.
