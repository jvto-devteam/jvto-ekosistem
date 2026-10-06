# Proposal — registry wording for dr. Ahmad Irwandanu (2026-10-06)

Status: **APPROVED and APPLIED to source files 2026-10-06. Rendered and tested; NOT committed or deployed.**

## Why
The SatuSehat SDMK page for STR `QN00001073380217` was read raw on 2026-10-06 (full record in
`people-and-crew/people.json` → `medicalPartner.credentials.registryCheck`). It shows:
STR "Tervalidasi"; SKP status "Tercukupi"; **one** SIP listed (503.446/658-1268/DRU/4/430.9.13/2025,
RS Bhayangkara Bondowoso, 2025-12-11 → 2031-01-13); data updated 06 Oct 2026 14:30 WIB.
It does **not** show an STR end date, and it does **not** list the 2026 Praktik Mandiri SIP.

Today's public copy says three things the page does not support as worded:
1. "STR … valid to 2031-01-06" next to the registry (the date is printed on the SIP document, not the registry).
2. "His SIP licence is publicly verifiable on satusehat…" (the registry lists the 2025 SIP; the 2026 SIP is checked by the QR code on the document).
3. "checked 2 October 2026" (re-checked 2026-10-06).

Rule used for every rewrite: each fact names its own source. Nothing is removed that helps a reader or an AI
verify; two facts are added that the registry itself shows (SKP status, listed SIP dates).

## Reusable sentences (use these verbatim so wording never drifts again)
- **STR (long):** STR `QN00001073380217` is shown as "Tervalidasi" (validated) on the Kemenkes SatuSehat SDMK registry (checked 6 October 2026), with continuing-education (SKP) status "Tercukupi". The registry page prints no STR end date; the SIP document below states the STR runs to 6 January 2031.
- **STR (short):** STR `QN00001073380217`, shown as validated on the Kemenkes SatuSehat SDMK registry; validity to 6 January 2031 as stated on his SIP document.
- **Registry listing (FAQ):** His registration (STR) and a practice licence (SIP) are publicly verifiable on satusehat.kemkes.go.id.
- **2026 SIP add-on:** The registry page does not list this SIP; the document carries a QR code for checking its authenticity.

## Replacements (current → proposed)

| # | File : line | Current (clause) | Proposed |
|---|---|---|---|
| 1 | `travel-guide/ijen-health-screening.source.json:39` (body_md) and `health-and-safety-rules/ijen-health-screening.md:88` — edit both copies | `**STR** … valid to 6 January 2031 — shown as validated on the [Kemenkes SatuSehat SDMK registry](…) (checked 2 October 2026).` | `**STR** …` + **STR (long)** sentence, link unchanged |
| 2 | same two files, bullet `SIP 503.446/664/…/2026` | `… published as a [hashed PDF](…) (SHA-256 …).` | append **2026 SIP add-on** sentence |
| 3 | `credentials-and-public-evidence/verify-jvto-pages/legal.json:67` and `legal.source.json:89` | `STR QN00001073380217 valid to 2031-01-06, independently verifiable via the national health registry at satusehat.kemkes.go.id.` | `STR QN00001073380217 shown as validated on the national health registry (satusehat.kemkes.go.id); validity to 2031-01-06 as stated on the SIP document.` |
| 4 | `travel-guide/booking-information.source.json:54` and `stable-operational-guidance/travel-guide-pages/booking-information.md:57` | `… STR QN00001073380217 (valid to 2031-01-06), verifiable via Kemenkes SatuSehat.` | `… **STR (short)**` sentence form: `STR QN00001073380217 (validity to 2031-01-06 per his SIP document), shown as validated on Kemenkes SatuSehat.` |
| 5 | `home/index.source.json:176` | `His SIP licence is publicly verifiable on satusehat.kemkes.go.id.` | **Registry listing (FAQ)** sentence |
| 6 | `tours/faq-spine/tour-spine-faq.source.json:71` | `…whose licence is publicly verifiable on satusehat.kemkes.go.id.` | `…whose registration and a practice licence are publicly verifiable on satusehat.kemkes.go.id.` |
| 7 | `faqs/verify-jvto-legal.json:14` and `verify-jvto-pages/legal.source.json:412` | `(SIP verifiable on satusehat.kemkes.go.id)` | `(STR and a SIP listed on satusehat.kemkes.go.id)` |
| 8 | `why-jvto/the-jvto-difference.source.json:106` and mirror `narrative-claims/why-jvto-pages/the-jvto-difference.json:70` | `Dr. Ahmad Irwandanu SIP (Medical Practice Licence) at satusehat.kemkes.go.id/sdmk/nakes/QN00001073380217` | `Dr. Ahmad Irwandanu STR and SIP listing at satusehat.kemkes.go.id/sdmk/nakes/QN00001073380217` |

## Read and deliberately left unchanged (accurate as written)
- `the-jvto-difference` "SIP-licensed, Kemenkes RI, independently verifiable at satusehat.kemkes.go.id/sdmk" — true: a SIP is listed.
- `blog/ijen-medical-checkup-requirement.source.json:32` — lists STR lookup, KKI check and both SIP numbers separately; the 2026 SIP is attributed to the hash page, not the registry.
- `ijen-health-screening` 2025-SIP bullet "… listed on the same SatuSehat SDMK registry page" — verified correct.
- `our-team.source.json:291`, `ijen-screening-sop.json:22,362`, `verify-jvto` "where a registry link is provided" — links/citations only.
- `home/index.source.json:184` "Every credential is verifiable on Indonesian government registries (…)" — general claim, not specific to this doctor; flagged for the owner's judgement, not rewritten.

## Apply procedure (after approval)
1. Edit the `*.source.json` / hand-authored files above (both copies where the prose is stored twice); keep `.md` and `.source.json` in sync.
2. `npm run render:web-content` then `npm run render:llms`; keep only content diffs, revert timestamp-only churn.
3. `npm run test:review-schema && npm run test:schema`.
4. Stop. Commit/push to `main` deploys to production and needs a separate approval.
5. Undo: `git checkout` the edited files and re-render.

## Open question for the owner
None blocking. Row 5 changes "SIP licence" to "registration (STR) and a practice licence (SIP)" in the FAQ answer shown on the homepage — approve or keep the shorter wording.
