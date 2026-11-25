# web-authoring-drift-round7: review permalink title and breadcrumb templates still typed in jvto-web

Status: DIKERJAKAN (2026-11-25, belum di-push; handoff-2026-11-25-web-authoring-drift-round7.md)
Found: 2026-11-25, round6 inventory (BreadcrumbList baseline of all 341 live routes)
Repo: both

## Evidence [terukur, 2026-11-25, D:/jvto-web working tree]
- `src/app/(website)/why-jvto/reviews/[id]/page.tsx` names the last BreadcrumbList step `` `${customerName}'s review` ``
  (live on every `/why-jvto/reviews/<id>`, e.g. `/why-jvto/reviews/181`: `Home > Why JVTO > Reviews > Wing Shan Lui's review`).
- `src/lib/seo/reviewDetailMeta.ts` `buildReviewTitle()` types the title templates `"<name> – <stars>Review of <brand>"` and
  `"<name> – <stars>Review: <package>"`. Brand comes from organization.json already (round5 retired the typed brand).
- Round6 moved every other breadcrumb name to ekosistem (`getRouteCrumbs`); these templates are a different class (per-record
  sentence templates), so they were left for this round instead of widening round6.

## Fix (ready to run)
- Add to `1-knowledge-and-evidence-core/why-jvto/reviews.source.json` `pageContent.permalink`:
  `{ "crumbLabel": "{NAME}'s review", "title": "{NAME} – {STARS}Review of {BRAND}", "titleWithPackage": "{NAME} – {STARS}Review: {PACKAGE}" }`
  (exact current wording, so live text is unchanged). Render, then `render:llms`.
- Web: read them through `loadEcosystemPage("/why-jvto/reviews")` (already loaded on the page as `hubPage`), fill with
  `whyFill`; a missing template = no crumb step / fall back to the bare name. Pass the crumb as `lastLabel` to `buildBreadcrumbJsonLd`.
- Guard: add `"'s review"`, `"Review of "`, `"Review: "` for those two files to `RETIRED` in `scripts/web-authoring-drift.test.ts`,
  red at HEAD then green; ekosistem assertion in `organization-display-fields.test.mjs`.
- Parity: titles and BreadcrumbList names of 3 review permalinks identical to production.

## Gate
Two pushes, ekosistem first; each needs the owner's approval.
