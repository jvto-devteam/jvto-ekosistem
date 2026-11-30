# Handoff 2026-11-30 — owner data live (tickets, hotels, vehicles, FOC, lunch, SLA)

Live: ekosistem #56 (merge 57a7222, deploy green) then jvto-web #217 (merge 589f6b9, deploy green).
Evidence: `state/qa/owner-data-before-2026-11-30.json` vs `state/qa/owner-data-after-2026-11-30.json`.

## Done (measured on production)
| Item | Before | After |
|---|---|---|
| Hotel FAQ on PDPs with confirmed hotels | absent | visible; FAQPage +1 (bromo-ijen-3d2n 18->19, 5d4n 21->22, bali 4d3n 21->22) |
| Papuma "example: Doho Homestay" | present | gone (confirmed hotel) |
| llms.txt rooming / POL-IE-02 ladder | "Maximum 2 guests" / no 12-18 row | "A standard room holds 2 guests" / full ladder |
| Checkout FOC (18 / 36 / 53 guests) | 1 / 2 / 3 FOC, no 5% | 0 / 1 / 3 FOC + 5% |
| Publication blockers | 33 | 1 (6D5N night 5, held for the owner) |
| Controls | /policy, bromo-1d1n (no hotel) | unchanged |

Not distinguishable on the page text: the duplicate 1-3 guests vehicle row (data only; the two "1-3 guests" strings on PDPs are inclusion text).

## Decisions recorded (state/goals.json)
entry-tickets-included-matrix-note-removed, hotels-named-instantly-confirmed, vehicle-ladder-single-row-per-size,
foc-policy-is-canonical, tumpak-sewu-lunch-included, availability-sla-instant.

## Open for the owner
- 6D5N (ijen-papuma-tumpak-sewu-bromo-malang-6d5n) night 5: plan says Holiday Inn Express Surabaya, itinerary
  Day 5 returns guests to the Malang hotel (overnight "Malang Hotel"), Day 6 = 60 min to Juanda. Night 5 carries
  status "owner-check" (blocker stays, no hotel FAQ on that tour) until the owner names the hotel.
- Taman Safari 3D2N Day 1 "Breakfast at Accommodation" marked included before any package night (not answered).
- Data contradictions (Madakaripura, Papuma, Tumpak Sewu start time, Bali Papuma 4D3N ferry) still need values.
