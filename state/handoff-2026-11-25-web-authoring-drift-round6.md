# Handoff 2026-11-25: web-authoring-drift round 6, breadcrumb names site-wide + why-jvto sidebar (LIVE di kedua repo, smoke 6/6)

Result: every BreadcrumbList step name on the site, the visible /blog breadcrumb and the why-jvto verify badge, hub heading and pill
now read ekosistem names. No "Home", "Verify JVTO", "Why JVTO", "Insights", "Destinations", "Quick Access" or LABEL_MAP is typed in
jvto-web any more. LIVE 2026-11-25 on owner's yes: ekosistem `c47320b8` (deploy 45604922765 success), web `19e2aa6e` on `live` (deploy 45605596794 success).

## Changes
- Ekosistem: `home/index.source.json` `content.payload.crumbLabel: "Home"`; `destinations/index.source.json` `content.payload.crumbLabel:
  "Destinations"` (no navLabel on either: it would rename their search record); `why-jvto/index.source.json`
  `chrome.verifyBadge {href, eyebrow, sub, claimIds:[OPS-VERIFY]}` (the "licenses" sentence needs a claim, per claim-coverage).
  Badge name = verify-jvto `crumbLabel` (one home).
- Web: `pageNavLabel.ts` `getRouteCrumbName` (navLabel → payload.crumbLabel → pageContent.crumbLabel → page title for the LAST step only;
  `/destinations/<slug>` = record name) + `getRouteCrumbs`. `builders.ts` `buildBreadcrumbJsonLd` is async and reads them; LABEL_MAP,
  `titleCaseFromSlug`, `buildBreadcrumbItems` removed. Callers: PageJsonLdCombined (2), destinations hub + `[slug]`, review permalink
  (crumb passed as lastLabel instead of overwriting the last step), crew profile (navLabel = roster name), tours hub, from-bali,
  from-surabaya, PDP, blog visible crumbs. Sidebars: `getWhyVerifyBadge()` via layout → Navbar → SidebarWhy; SidebarDesktop and
  `why-jvto/[slug]` read the badge and the hub navLabel.

## Verified [terukur, 2026-11-25]
- Web: `tsc` clean; `test:guards` exit 0; `test:stale` exit 0; `web-authoring-drift` red at HEAD (2 of 4 fail) then 4/4 green
  (+15 RETIRED literals, plus a new src-wide class test: no `name|label: "Home"` / `?? "Home"`). Lint: 0 errors in the touched files
  (one `_ctx` warning in builders.ts was already at HEAD).
- Ekosistem: `organization-display-fields.test.mjs` red before the source edit, green after; `test:review-schema` + `test:schema`
  exit 0 (76); `validate:schema` 339/339; `check:single-home` 0 new.
- Local build (local ekosistem :4178) exit 0, 3 builds. BreadcrumbList of all 341 routes, local vs production: 313 identical, 28 differ,
  every one intended: blog `Blog` → `Insights` and post titles instead of slugs (`2026 06 11 Kawah Ijen Guide` → `Your Complete
  Kawah Ijen Guide: …`); `/isic`, `/markets` steps that point at no page dropped; policy/travel-guide hubs and leaves use their navLabel
  (`Policy Hub`, `Travel Guide Hub`, `Privacy & Data Protection`, `Legal & Licenses`, `History & Artifacts`, `Contact Us`), the names
  those pages already SHOW live; `/why-jvto/our-team/boy` `Boy (Ahboy)` = its visible crumb; destinations home item `…com` → `…com/`.
  0 routes without a BreadcrumbList. Final build after hardening = previous build (0 changed).
- Visible text, 17 routes local vs production: identical except the Cloudflare email artefact. One PDP block order differs
  (`/tours/from-bali/bromo-ijen-3d2n` accommodation); the pdpPage diff is crumb lines only, so not from this round [dugaan: local hotel data].
- Adversarial review (2 lenses + refute per finding): 3 findings, 0 confirmed. Two taken as hardening: title fallback only for the last
  step; wider Home regex.

## Moved (not dropped)
- `state/fix-ready/web-authoring-drift-round7-review-permalink-templates.md` [SIAP]: `"<name>'s review"` crumb and the review title
  templates in `reviewDetailMeta.ts` (per-record sentence templates, a different class).
- Note: "Home" now lives in 3 kinds of ekosistem field (home crumbLabel, verify homeLabel, why-jvto chrome.links.home); all "Home",
  same count as before (the typed web copy moved, none added). Pointing the visible crumbs at the home crumbLabel is optional.

## Commit (waits for the owner's yes), explicit paths
Ekosistem (main, ahead 1 = docs `089cfc0d`):
```
git add 1-knowledge-and-evidence-core/home/index.source.json 1-knowledge-and-evidence-core/destinations/index.source.json 1-knowledge-and-evidence-core/why-jvto/index.source.json 5-experience-engine/public-website/pages/home.website-output.json 5-experience-engine/public-website/pages/destinations.website-output.json 5-experience-engine/public-website/pages/why-jvto.website-output.json scripts/test/organization-display-fields.test.mjs state/fix-ready/web-authoring-drift-round6-sitewide-crumbs-sidebars.md state/fix-ready/web-authoring-drift-round7-review-permalink-templates.md state/handoff-2026-11-25-web-authoring-drift-round6.md
git diff --cached --numstat
```
Do not stage: timestamp-only render files (feeds, manifests, llms.txt, schema-output), `crew-phone-public-api.md`, `web-guards-not-in-ci.*`,
`state/context/families.md`, `state/explored.md`, `handoff-2026-11-21-konteks-dasar-1.md`, `state/redesign-validation/` (other sessions).
Web (`feat/nav-followups` = `origin/live` 0815c856):
```
git add scripts/web-authoring-drift.test.ts src/lib/ecosystemContent/pageNavLabel.ts src/lib/ecosystemContent/familyNav.ts src/lib/seo/jsonld/builders.ts src/lib/tours/pdpPage.tsx src/components/seo/PageJsonLdCombined.tsx src/components/website/Navbar.tsx "src/app/(website)/layout.tsx" "src/app/(website)/blog/page.tsx" "src/app/(website)/destinations/page.tsx" "src/app/(website)/destinations/[slug]/page.tsx" "src/app/(website)/tours/page.tsx" "src/app/(website)/tours/from-bali/page.tsx" "src/app/(website)/tours/from-surabaya/page.tsx" "src/app/(website)/why-jvto/sidebar.tsx" "src/app/(website)/why-jvto/SidebarDesktop.tsx" "src/app/(website)/why-jvto/[slug]/page.tsx" "src/app/(website)/why-jvto/reviews/[id]/page.tsx" "src/app/(website)/why-jvto/our-team/[slug]/page.tsx"
```
(18 files; do not stage `.claude/launch.json`.)

## Push order REQUIRED: ekosistem first
If the web goes live first: the Home step and the /destinations step drop out of every BreadcrumbList, and the why-jvto verify badge
disappears. Check after the ekosistem deploy:
```
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/" | grep -o '"crumbLabel":"[^"]*"'
```
Smoke after the web is live: `/blog` visible `Home › Insights`; BreadcrumbList `/policy/privacy` = `Home>Policy Hub>Privacy & Data
Protection`; `/destinations/mount-bromo` = `Home>Destinations>Mount Bromo`; `/why-jvto/our-team/gufron` last step `Gufron`; mobile
menu Why JVTO shows `◆ Quick Access / Verify JVTO / Legal docs, licenses & proof library`.

## Live result [terukur, 2026-11-25]
- Ekosistem API: `/` crumbLabel `Home`, `/destinations` crumbLabel `Destinations`, `/why-jvto` verifyBadge present.
- Live BreadcrumbList: `/policy/privacy` Home>Policy Hub>Privacy & Data Protection; `/destinations/mount-bromo` Home>Destinations>Mount Bromo;
  `/why-jvto/our-team/gufron` …>Gufron; `/blog` Home>Insights (visible crumb also `Home | Insights`); `/tours/from-bali` Home>All Tours>Tours From Bali;
  `/why-jvto/reviews/181` …>Wing Shan Lui's review. 6/6 as expected. Homepage HTTP 200.
- Badge: `Quick Access` + sub in the layout payload (mobile menu). SidebarDesktop renders only on `why-jvto/[slug]`, which serves no live route
  (all five why-jvto subroutes are explicit folders), so its heading/badge has no live page to check.
- Web commit was 19 files (the "18" above was a miscount; the path list itself had 19).
