# Orphan copies archived 2026-11-22 (owner approved)

34 files moved here from `2-product-and-commercial-core/`: 17 `pricing-rules/tours__*.pricing.json` and 17 `routes-and-itineraries/tours__*.itinerary.json`.

Nothing read them: no script, server route or jvto-web module. The product contracts were the only live home. Comparison on 2026-11-22: pricing had 0 values not in the contract. Itinerary differed only by older day-summary wording (the contracts were edited later).

Each contract's `pricing_rule_ref` / `itinerary_ref` now points here, so the provenance stays. Edit prices and itineraries in `tour-products/*.product-contract.json`, never here. See `state/fix-ready/orphan-data-files-no-reader.md`.
