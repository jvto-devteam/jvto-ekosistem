# Handoff 2026-12-01 — Wave 3 part 2 + Wave 4 ready, waiting for owner merges

Read this first in the next session. Master plan: /root/.claude/plans/primary-objective-berdasarkan-hasil-graceful-finch.md
(if that path is gone: Wave 4 = ID locale per goals.json decision id-locale-now).

## Open PRs (both reviewed, nothing else to build)
| PR | Content | State | Next |
|---|---|---|---|
| jvto-ekosistem#60 (branch claude/hopeful-hamilton-fl3rt7) | Tumpak Sewu 20/20 blocks (new where-to-stay, ID entrance-fees); i18n.id for Madakaripura (20), Papuma (19), travel-guide ijen-health-screening, tours/from-bali + from-surabaya (EN "all-inclusive" removed, B2 precedent); Ijen ID health_certificate_coordination + 10 wording fixes; i18n hash generalised to 3 families with coverage + token parity; robust stamp-i18n-hash; new test i18n-locked-facts; renderer emits page.i18n.id; decision id-routes-outside-route-index (gate stays 54) | CI green, Codex 0, adversarial code review 0 confirmed, 2 translation review rounds (62 fixes) | Owner: "merge 60" (auto-mode refuses merge without an explicit word) |
| jvto-web#218 (branch claude/hopeful-hamilton-fl3rt7) | /id/travel-guide/[slug], /id/tours/[hub]; reciprocal hreflang on EN twins (only with overlay); sitemap /id entries; route contract families + floors (destinationSlugsId 5, guideSlugsId 1, tourHubsId 2); EN-only blocks dropped on ID; /id link mapping; hub OG | Codex 0; guards RED only because eko#60 not on main (explained in a PR comment); local build + next start verified | After #60 deploy is green: re-run guards (gh api -X POST repos/jvto-devteam/jvto-web/actions/runs/46533519127/rerun-failed-jobs), then owner "merge 218" |

## After both deploys (DONE needs live proof, Rule 9)
- Measure on production: 8 /id routes 200, lang=id, canonical self, hreflang en/id/x-default reciprocal (EN twins too);
  /id/travel-guide/best-time-to-visit 404; controls /tours, /policy, /travel-guide/best-time-to-visit without id alternate;
  FAQPage questions = visible blocks (Madakaripura 20, Papuma 19, Tumpak 20, Ijen 22, guide 5); sitemap lists 8 /id URLs.
  Script used locally: /tmp/claude-0/-home-user/0e15bee4-ece5-5914-8db6-c3a3cbdc3a13/scratchpad/idcheck.mjs (scratchpad; may be gone — rewrite: fetch each route, read canonical, <link rel="alternate" hrefLang>, lang="id", count "@type":"Question").
- Then eko follow-up (spec step L3): verify-live-parity expectations for /id/travel-guide and /id/tours + a hreflang reciprocity check.

## Owner items still open
- 🔴 Re-upload 5-experience-engine/partner-feed/google-things-to-do.feed-output.json if the feed was ever uploaded by hand (old one promised a cash refund).
- 🟡 Plan B alternatives from AllTrails (Kalipait, Watudodol, Baluran Bukit Batuhitam, Coban Kaca, Budug Asu): owner to say which crew can run; then add to closure rules.
- 🟢 Papuma rock type + coordinates, Bali Papuma 4D3N ferry direction: owner values needed.
- 🟢 Backlog slots (goals.json): ID copy for /tours shared hub FAQ; ID labels for the Ijen operating-fact grid; ID labels for guide byline/evidence cards.

## Done and live on 2026-11-30 (for context)
Entry tickets included (matrix note removed); hotels named per night confirmed + hotel/rooming FAQ on 16 PDPs; vehicle ladder single row;
FOC policy canonical in checkout (web#217, live-verified 18/36/53 guests); Tumpak Sewu lunch included; SLA instant; publication blockers 0;
6D5N night 5 Whiz Prime Malang, Day 6 pickup 4 h before flight; Taman Safari Day 1 breakfast own expense;
Madakaripura walk ~2 km each way 30-45 min, Tumpak descent ~1 km (2 km round trip), Bromo tickets booked online by JVTO (bromotenggersemeru.org);
AllTrails snapshot state/external-corroboration/alltrails-2026-11-30.json.
