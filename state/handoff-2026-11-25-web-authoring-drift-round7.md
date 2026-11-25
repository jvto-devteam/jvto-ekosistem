# Handoff 2026-11-25: web-authoring-drift round 7, review permalink text (LIVE di kedua repo, smoke 271/271)

Result: every word on `/why-jvto/reviews/<id>` (title, meta/og/twitter description, H1, "Posted on", "via", crew and package
headings, package link, last BreadcrumbList step, 404 title) is authored in ekosistem `why-jvto/reviews` `pageContent.permalink`.
jvto-web only fills `{TOKENS}` per record, measures and truncates. Widened from the fix-ready scope (title + crumb) to the whole page,
same class, so no round8 is left for it. LIVE 2026-11-25 on owner's yes: ekosistem `93a4bb87` (deploy 45611650343 success), web `e311052f` on `live` (deploy 45611998520 success).

## Changes
- Ekosistem: `1-knowledge-and-evidence-core/why-jvto/reviews.source.json` `pageContent.permalink` {heading, crumbLabel, notFoundTitle,
  title, titleWithPackage, stars, description{head, rating, platform, when, subjectWithPackage, subject, crew, listSeparator,
  listLastSeparator, end, cta}, labels{postedOn, via, crewHeading, packageHeading, packageLink}}, exact live wording. Rendered.
  `organization-display-fields.test.mjs` round7: deepEqual on the whole rendered object.
- Web: `src/lib/seo/reviewDetailMeta.ts` `fillReviewText` (a required token missing = "" for the whole template, G3) and
  `ReviewPermalinkText`; `buildReviewTitle`/`buildReviewDescription` fill the templates (truncation and candidate order unchanged).
  `why-jvto/reviews/[id]/page.tsx` reads `permalinkSource()` (hub page, also `reviewCrewNote`), each label renders only when present.
  `scripts/web-authoring-drift.test.ts` +17 RETIRED literals.

## Verified [terukur, 2026-11-25]
- Web: `tsc` clean; `test:guards` exit 0; `test:stale` exit 0; eslint clean on both files; drift test red at HEAD code (1 of 4 fail),
  4/4 green after.
- Ekosistem: round7 assertion red before render, green after; removing `permalink.stars` makes it fail (probe, restored);
  `test:review-schema` + `test:schema` exit 0; `validate:schema` 339/339; `check:single-home` 0 new.
- Local build (local ekosistem :4178) exit 0. All 271 review permalinks, local vs production: 271/271 identical on title, description,
  og/twitter title+description, og image alt, whole `<main>` text, BreadcrumbList, WebPage name/description. Unknown id: both 404.
- Adversarial review (2 lenses, refute per finding, old-vs-new over all 271 records + 320 synthetic truncation cases): 2 confirmed.
  (1) id 72 name stored as `"Choa Jared "`: H1 bytes now trimmed (`Choa Jared Review`, was two spaces). Same on screen (HTML collapses
  whitespace), matches the crumb which was already trimmed; kept. (2) ekosistem test only checked truthiness and skipped `stars` and
  `notFoundTitle`: fixed to deepEqual.

## Commit (waits for the owner's yes), explicit paths
Ekosistem (main, ahead 1 = docs `e2da3793`, rides along):
```
git add 1-knowledge-and-evidence-core/why-jvto/reviews.source.json 5-experience-engine/public-website/pages/why-jvto__reviews.website-output.json scripts/test/organization-display-fields.test.mjs state/fix-ready/web-authoring-drift-round7-review-permalink-templates.md state/handoff-2026-11-25-web-authoring-drift-round7.md
git diff --cached --numstat
```
Do not stage: timestamp/uploadDate-only render files (schema-output, feeds, manifests, other website-output, llms.txt), and other
sessions' files (`web-guards-not-in-ci.md`, `handoff-2026-11-21-konteks-dasar-1.md`, `crew-phone-public-api.md`, `state/explored.md`,
`state/context/families.md`, `state/redesign-validation/`).
Web (`feat/nav-followups` = `origin/live` 19e2aa6e):
```
git add scripts/web-authoring-drift.test.ts src/lib/seo/reviewDetailMeta.ts "src/app/(website)/why-jvto/reviews/[id]/page.tsx"
```
(3 files; do not stage `.claude/launch.json`.) Push web with `git push origin feat/nav-followups:live`.

## Push order REQUIRED: ekosistem first
If the web goes live first, every review permalink loses its title, description, H1, labels and last crumb step (G3). Check after the
ekosistem deploy:
```
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/why-jvto/reviews" | grep -o '"crumbLabel":"[^"]*review"'
```
Smoke after the web is live: `/why-jvto/reviews/62` title `Megane – 5★ Review: 4 Day Ijen, Papuma Beach, Tumpak Sewu…`, H1
`Megane Review`, `via Trustpilot`, crumb last step `Megane's review`; re-run the 271-route compare (scratchpad `rv.mjs`) if in doubt.

## Live result [terukur, 2026-11-25]
- Ekosistem API `/why-jvto/reviews` carries `permalink` (crumbLabel, stars, notFoundTitle seen).
- All 271 live review permalinks after the push vs the pre-push baseline: 271/271 identical (title, description, og/twitter, og alt,
  `<main>` text, BreadcrumbList, WebPage name/description). New code proven live: `/why-jvto/reviews/72` H1 bytes = `Choa Jared Review`
  (single space; old code printed two). Homepage HTTP 200.
