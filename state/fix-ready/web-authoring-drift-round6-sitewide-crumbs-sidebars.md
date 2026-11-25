# web-authoring-drift-round6: site-wide breadcrumb names and why-jvto sidebars still typed in jvto-web

Status: DIKERJAKAN (2026-11-25, belum di-push; lihat state/handoff-2026-11-25-web-authoring-drift-round6.md)
Found: 2026-11-25, adversarial review of round5 (findings #2 and #5)
Repo: both

## Evidence [terukur, 2026-11-25, D:/jvto-web working tree]
- `src/lib/seo/jsonld/builders.ts` types the site-wide BreadcrumbList names: a segment map (e.g. `"verify-jvto": "Verify JVTO"`, ~line 178) plus
  `name: "Home"` (~line 198). These feed the BreadcrumbList on every route that uses `buildBreadcrumbJsonLd()`.
- `src/app/(website)/why-jvto/sidebar.tsx:236` (`SidebarWhy`, loaded by `Navbar.tsx` through dynamic import) and
  `why-jvto/SidebarDesktop.tsx:155` (imported by `why-jvto/[slug]/page.tsx`) type `Verify JVTO`. `why-jvto/[slug]/page.tsx:245`
  types the pill `Why JVTO`. Per the web CLAUDE.md, `why-jvto/[slug]` currently serves 0 slugs; `sidebar.tsx` is live (navbar).
- Round5 already moved the verify-jvto hero crumbs, the sub-nav heading, and `verify-jvto/schema.ts` BreadcrumbList names to
  `verify-jvto.source.json` `pageContent.{homeLabel,crumbLabel}`.

## Fix (ready to run)
- Inventory first: `git grep -n -E 'name: "Home"|: "[A-Z][a-z]+( [A-Z&][a-z]+)*",?$' src/lib/seo/jsonld/builders.ts`, and list every caller of
  `buildBreadcrumbJsonLd`. Map each segment name to the page's navLabel (`getRouteNavLabels`). Hubs without a navLabel
  (`/verify-jvto`, `/`) get `getVerifyCrumbLabels()` or the why-jvto `chrome.links.home.label`. A missing name means that step is left
  out (`breadcrumbItems`).
- Sidebar: read the label from the same sources, or pass it as a prop from the server parent.
- `RETIRED` red at HEAD, then green; parity with the round4 `parity.mjs` script, plus a BreadcrumbList name comparison against production.

## Gate
Two pushes, ekosistem first only if a source changes; each needs the owner's approval.
