# web-authoring-drift-round5: breadcrumb "Home" / "Verify JVTO" still typed in jvto-web

Status: SELESAI 2026-11-25, LIVE (lihat handoff-2026-11-25-web-authoring-drift-round5.md; status diperbarui 2026-11-26 dari handoff itu)
Found: 2026-11-25, adversarial review of round4 (finding #15)
Repo: both (ekosistem holds the label; the web reads it; empty = no crumb)

## Evidence [terukur, 2026-11-25, `git grep` in D:/jvto-web working tree]
- `>Home</Link>` is typed 6 times: verify-jvto hub + 4 sub-pages (legal, history-artifacts, police-safety,
  press-recognition), and why-jvto/our-team/[slug].
- `>Verify JVTO</Link>` is typed 4 times (the 4 verify-jvto sub-pages, breadcrumb middle step).
- The 4 sub-pages' **current** crumb already reads the sub-nav's active navLabel (round4). `/why-jvto/*` crumbs
  read `pageContent.chrome.links.home.label` and the navLabels (round4).
- `/verify-jvto` and `/` have no `meta.navLabel` on purpose: `generate-evidence-amplification.mjs` titles each navbar
  search record `meta.navLabel || meta.title`, so adding one would rename the visible search titles.

## Fix (ready to run)
- In ekosistem `verify-jvto.source.json` `content.payload.pageContent`, add `crumbLabel: "Verify JVTO"` and
  `homeLabel: "Home"` next to the existing `subNavLabel`. Pin them in `scripts/test/organization-display-fields.test.mjs`.
- In the web, `getVerifySubNav()` (`src/lib/ecosystemContent/familyNav.ts`) returns those labels too. The 5 verify pages
  render each crumb only when its label exists. our-team/[slug] reads `whyChrome(hub).links.home.label` like the other why-jvto pages.
- Add the typed literals to the `RETIRED` list in `scripts/web-authoring-drift.test.ts`: red at HEAD, then green.
- Verify with the round4 parity script (a build pointed at the local `server.mjs` on 4178). Visible text must stay identical.

## Gate
Two pushes, ekosistem first, each with the owner's approval.
