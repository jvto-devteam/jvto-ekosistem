# Handoff 2026-10-23 (late): FALLBACK_* removed from jvto-web

Result: all 14 FALLBACK_* constants are gone (WEB bd475c85 on `live`, EKO 2b48f1e2 on `main`), both deployed and live.

## Verified (live)
- `npm run check:live-jsonld`: 331 pages, 0 dangling @id, 0 vocabulary violations (bytes 2606265 -> 2606323 = three `elevation` fields).
- New builders vs HEAD builders on real EKO facts: byte-identical except `geo.elevation` on tumpak-sewu (400 m), madakaripura (620 m), papuma (5 m); live shows all three.
- /verify-jvto/legal carries `permitNumber` 1102230032918 (NIB, TDUP); ijen-crater page still shows the health-certificate block.
- 17 live tour pages use real `/uploads/` images, so the removed image fallback was never in use.
- Guards: web `scripts/no-new-fallback.test.ts` (empty baseline + builders-without-facts test); EKO `scripts/test/web-schema-facts-complete.test.mjs` (in `test:schema`).

## Found on the way
- EKO authors `tourist_attraction_facts` in snake_case; the web read camelCase and the fallback hid it. Fixed to snake_case.
- Old fallbacks held stale text EKO had already overridden (TDUP "Kementerian Pariwisata", older SE35 wording); gone now.

## Also closed in the follow-up commit (same task)
- Lead time and the other typed tour defaults: web reads channelMetadata/offers/gear/marketing/compliance from the contract (all 17 complete). Nothing typed at tourPackageDetail.ts.
- Organization hasCredential: web copy and attachOrgCredentials deleted; organization.json is the only author.
- Founder: credentials, SHA-256 hashes, press items, photo captions, name/jobTitle/role now in entity-graph-schema-facts.json (founder.credentials, founder.subjectOf). New builder output equals the old one with key order ignored.
- Dead buildOrganizationReferenceSchema deleted; check-fact-drift.mjs no longer compares literals that no longer exist.

## Next
Re-measure (state/ai-visibility/README.md) 4-8 weeks after the last deploy.

## Owner
Unchanged from handoff-2026-10-23-next-session.md (third-party profile mismatch, SE.35 links, Radar link, crew KTA scans, Wikidata Papuma, delete TINA secrets).
