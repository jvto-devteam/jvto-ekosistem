# Handoff 2026-12-02: field photos, image licence, validator retry, jvto-ship skill (all live)

Read first in the next cloud session: the skill `/jvto-ship` (jvto-web `.claude/skills/jvto-ship/SKILL.md`, with
`process-map.md` and `measure-live.mjs` beside it). This handoff supersedes `handoff-2026-12-01-wave4-ready.md`;
the Wave 4 Indonesian work there was dropped (decision `no-indonesian-locale`, eko #62, web #219/#220).

## Open PRs
None. Every PR from this session is merged and deployed green.

## Done and live on 2026-12-02
| PR | What | Live proof |
|---|---|---|
| web #221 + eko #63 | 16 crew field photos as a credited gallery on Ijen (4), Bromo (7), Tumpak Sewu (4), Papuma (1); new heroes/og:image on the four; homepage card variants (`homeImageVariants.ts`); ImageObject per photo, `creator` = `/why-jvto/our-team/<code>#person`, `primaryImageOfPage` = hero; 4 Ijen authority documents (BBKSDA PG.2245, PG.2398, SE.748; PVMBG 965/2024, captioned historical) in `verify-jvto-assets-inventory.json` and `departure-closures.json` `authorityClosures[]` (reasons null) | `state/qa/field-photos-before-2026-12-02.json` vs `field-photos-after-2026-12-02.json`; Madakaripura control unchanged |
| eko #64 + web #222 | `/policy/image-license` (55th CMS route; deploy gate 54 -> 55); `license` + `acquireLicensePage` (`/contact`) on every gallery ImageObject; sitemap, route contract, sidebar Camera icon | Route 200, canonical self, in sitemap, licence fields on every photo |
| web #223 | `validate:review-pages` retries each failed page once after 5 s (post-restart 502 had failed a healthy deploy) | Deploy 271/271 |
| web #224 | Skill `jvto-ship` (cloud runbook, coupling checklists, deploy order, 34 traps), `process-map.md` (15 phases, pain points), `measure-live.mjs` (visible text without head/scripts/styles, nested @type count) | Deploy green; files on `origin/live` |

Decision added: `guest-trip-photos-consented` (guests agreed; uploader in the crew photo group = photographer = roster `#person`).

## Owner sources on Google Drive (private; folder ids only, contents not copied here)
- Image pipeline: folder `1UwfUSWXJgYTf4OUPSQKP9lnqbd21TnyC` (photos already used; the ~145 raw photos are not on Drive yet).
- "Dokumen & Regulasi": folder `1PtVc6LbIA6iOrOfj_2i8_43CrkrJLlAX`. The Profil Perseroan carries personal data (dates of birth,
  shareholdings, phones): never publish it. Akta No. 60 belongs to HPWKI, not PT JVR.

## Still open
| Item | Kind | Next |
|---|---|---|
| Google Things-to-Do feed | owner | If a copy was ever uploaded by hand (Spotinga), re-upload `5-experience-engine/partner-feed/google-things-to-do.feed-output.json`; regenerate first with `python3 scripts/transform_jvto_to_ttd_feed.py` after any contract change |
| GSC image-licence report | measure | About 2026-12-09: inspect the four pillars in Search Console for image licence warnings |
| Madakaripura gallery | owner data | Fifth pillar has no field photos; needs Madakaripura photos on Drive |
| P2-CREW-FIELD crew passage | build, needs owner/crew input | `field-observations/observations.json` passage per pillar (`firstHand` blocks) |
| Plan B candidates Papuma/Bromo | owner | `ownerApproved: false` in `closure-plan-b-rules.json`; Kalipait and Kawah Wurung geo null |
| Residuals | technical, low | Ijen/Tumpak og:image is 4:3 (not 1.91:1); `/destinations` hub still inlines the old hero as the `#attraction` image (`jvto-web src/lib/seo/jsonld/builders.ts`) |
| P1-BBKSDA-HOME | measure | Re-measure on or after 2026-12-24 (PRIORITIES.md) |
