# Handoff 2026-12-03: crew trip photos to the website (decision `trip-photos-to-web`)

Branch `claude/zen-goldberg-43mw66` in jvto-ekosistem (PR jvto-devteam/jvto-ekosistem#68) and jvto-web
(PR jvto-devteam/jvto-web#227). Not merged: both merges need the owner, one at a time (ekosistem first, then web).

## What is done

| Item | Where | Verify |
|---|---|---|
| Inventory, 600 photos, no guest name | `1-knowledge-and-evidence-core/media/trip-photo-inventory.json`, schema `schemas/trip-photo.schema.json` | `node scripts/test/trip-photo-inventory.test.mjs` |
| Scripted publish (585 approved, 15 held by owner rule / duplicate) | `scripts/publish-trip-photos.mjs --originals <dir> --web ../jvto-web [--dry-run]` | dry run after a run: `0 file(s) would change` |
| 1170 WebP (full + 480w thumb), 87 MB | jvto-web `public/images/trips/` | |
| Galleries | 5 destination `gallery[]`, 12 contract `fieldGallery[]`, guide `ijen-health-screening` section gallery + `i18n.id` captions | |
| ImageObject per photo, one `@id` everywhere, licence + creator + contentLocation | `scripts/lib/build-destination-schema.mjs` (`galleryImageNodes`, `contentLocation`, `isRenderableGalleryItem`), `scripts/lib/build-guide-schema.mjs` | `npm run test:schema`, `npm run validate:schema` |
| DOM parity: same rule both sides | jvto-web `src/components/evidence/EvidenceGallery.tsx` `isRenderableGalleryItem`, used by `destinations/[slug]/page.tsx` and `tourPackageDetail.ts` | parity script below |

Captions: written from the pixels where the inventory has `curation.caption`; otherwise a template from stage, place
and tour, ending with the posting date (or trip reference when undated) and "photo n of m", so no caption repeats in a graph.

Test changes made on purpose: schema size budgets raised with measured values (comment per file),
`no-personal-phone` regex no longer matches inside hex ids, destination and guide tests accept organisation credit,
array creators, and `sha256` as the hash of a trip photo.

## Open

- **Pickup origin bug: fixed 2026-12-03** (branch `claude/zen-goldberg-43mw66`, after #68). `derivePickup` now reads
  the pickup point from day 1's first activity `fromLocation` (else `originCity`) and the drop point from the last
  activity's `toLocation` (else `endCity`), resolved through `tomtom-geotag-index.json` via `scripts/lib/geotag-place.mjs`
  (shared with publish-trip-photos). Before, origin was the first leg's `locationGeo` (e.g. RM Handayani Paiton).
  `pickup.mapsUrl` is read by no page or schema today: a data correction, nothing visible changes.
- Photographers listed in the sheet with no published roster record (open slot): their photos credit the trip's
  published crew or the organisation; adding them to `people.json` moves the credit to their `#person` on the next run.
- Live proof after deploy: re-run the parity script against production on the same 18 routes.

## Parity check

```bash
node <scratchpad>/parity.mjs http://127.0.0.1:3000 /destinations/mount-bromo /tours/from-surabaya/ijen-bromo-madakaripura-3d2n
```
