# Meta length — approved and applied 2026-10-08

Approved by owner and APPLIED 2026-10-08. Limits: description <= 155 chars (hard test <= 160), title <= 60 target (hard test <= 65).
Credential claims are unchanged in meaning: NIB 1102230032918, TDUP, BBKSDA, Tourist Police, 2015 Booking.com award, Stefan Loose, 20% deposit, 48h, 100% Lifetime Package Credit.

## /blog/2026-06-11-ijen-medical-checkup-requirement
`1-knowledge-and-evidence-core/blog/ijen-medical-checkup-requirement.source.json`

**description** old (190):
> Before you hike Kawah Ijen, a health certificate is mandatory for every guest under BBKSDA regulations. Here's what the screening involves, who issues it, and what happens if you don't pass.

new (153):
> A health certificate is mandatory for every guest hiking Kawah Ijen under BBKSDA rules. What the screening involves, who issues it, and what if you fail.

**title** old (72):
> Why Ijen Trekking Requires a Medical Checkup — And What Actually Happens

new (44):
> Why Ijen Trekking Requires a Medical Checkup

## /blog
`1-knowledge-and-evidence-core/blog/index.source.json`

**description** old (161):
> Explore our articles on choosing a legal operator, understanding Ijen health screening, and maximizing your East Java trip. Expert advice from a police-led team.

new (130):
> Guides on choosing a legal operator, Ijen health screening and planning your East Java trip. Expert advice from a police-led team.

## /blog/why-not-unlicensed-ijen-operator
`1-knowledge-and-evidence-core/blog/why-not-unlicensed-ijen-operator.source.json`

**description** old (225):
> The volcano is the same. Everything around it — your legal recourse, the safety chain, the regulatory framework that protects you — is not. A guide to the four risk categories of booking an unlicensed East Java tour operator.

new (144):
> Same volcano, different protection: legal recourse, the safety chain and regulation. The four risks of booking an unlicensed East Java operator.

## /verify-jvto/press-recognition
`1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/press-recognition.source.json`

**description** old (171):
> Independent press coverage confirming JVTO's identity: Detik.com Tourist Police article, the Stefan Loose Indonesia guidebook, and the 2015 Booking.com Guest Review Award.

new (144):
> Independent press on JVTO: a Detik.com Tourist Police article, the Stefan Loose Indonesia guidebook and the 2015 Booking.com Guest Review Award.

## /verify-jvto
`1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json`

**description** old (260):
> Independently verify PT Java Volcano Rendezvous: NIB/TDUP registration, the founder's Tourist Police authority, SHA-256-signed document scans, press recognition, and operating history since 2015. Check every claim against government registries before you book.

new (154):
> Verify PT Java Volcano Rendezvous: business ID (NIB), tourism licence (TDUP), Tourist Police authority, signed document scans and press. Check registries.

**browserTitle** old (67):
> Verify JVTO — Credentials, Police Authority, Press & History | JVTO

new (59):
> Verify JVTO: Credentials, Police Authority & History | JVTO

## /
`1-knowledge-and-evidence-core/home/index.source.json`

**description** old (199):
> Private Bromo, Ijen & Tumpak Sewu tours from Surabaya or Bali. Licensed Indonesian operator (Licence 1102230032918), police-led safety culture, all-inclusive packages, Ijen health screening included.

new (154):
> Private Bromo, Ijen & Tumpak Sewu tours from Surabaya or Bali. Business ID (NIB) 1102230032918, police-led safety, all-inclusive, Ijen screening included.

**browserTitle** old (82):
> Tourist Police-Led Private Volcano Tours in East Java | Java Volcano Tour Operator

new (60):
> Tourist Police-Led Private Volcano Tours in East Java | JVTO

## /markets/malaysia
`1-knowledge-and-evidence-core/markets/malaysia.source.json`

**browserTitle** old (82):
> Bromo & Ijen Tours for Malaysia Travelers | Private East Java Volcano Tours | JVTO

new (56):
> Private Bromo & Ijen Tours for Malaysia Travelers | JVTO

## /markets/singapore
`1-knowledge-and-evidence-core/markets/singapore.source.json`

**browserTitle** old (83):
> Bromo & Ijen Tours for Singapore Travelers | Private East Java Volcano Tours | JVTO

new (57):
> Private Bromo & Ijen Tours for Singapore Travelers | JVTO

## /policy/booking-payment-cancellation
`1-knowledge-and-evidence-core/policies/booking-payment-cancellation.source.json`

**description** old (215):
> How to book, pay, and cancel with JVTO: website-only booking, 20% deposit, and the Lifetime Package Guarantee — cancel your whole booking 48h+ before Day 1 for 100% Lifetime Package Credit (never expires, not cash).

new (141):
> Book on the website with a 20% deposit. Cancel the whole booking 48h+ before Day 1 for 100% Lifetime Package Credit: never expires, not cash.

## /why-jvto/our-story
`1-knowledge-and-evidence-core/why-jvto/our-story.source.json`

**description** old (161):
> Documented JVTO history: Booking.com award 2015, the Stefan Loose guidebook listing, and physical artifacts tracing the operator's roots in Bondowoso, East Java.

new (153):
> Documented JVTO history: the 2015 Booking.com award, the Stefan Loose guidebook listing and physical artifacts tracing our roots in Bondowoso, East Java.


---

## Notes for approval

1. **What is live.** Pages use `meta.description` and `meta.browserTitle` (or `meta.title` when there is no `browserTitle`); verified on `/verify-jvto/legal`, `/markets/malaysia`, `/blog/why-not-unlicensed-ijen-operator`.
2. **Blog medical-checkup page (decision for owner).** This source has no `browserTitle`, so the 72-char `title` is both the `<title>` and the page headline. Shortening it to "Why Ijen Trekking Requires a Medical Checkup" also shortens the visible H1. Alternative: keep the H1 and add a `browserTitle`. Check that the renderer reads `browserTitle` for blog pages before choosing.
3. **Identical copies.** `markets/*` store the title in both `title` and `browserTitle`; several pages store the description in 2-3 places. The apply step replaces every identical copy of the old string so no half-edited copy is left.
4. **Not copies.** `contact`, `tours/from-bali`, `tours/from-surabaya` and the `seo.description` / `hero.lede` of the unlicensed-operator post are short ledes that open the description. They stay as they are.
5. **Credential wording.** home uses "Business ID (NIB) 1102230032918" instead of "Licence 1102230032918", following the English-first credential-name decision in `state/goals.json`. Confirm.

## Apply plan (after approval)

1. Replace old strings with approved ones in each `*.source.json` (all identical copies) and in any hand-authored `.json` sibling that holds the same string (clean-up: no old text left behind).
2. `grep -rF` each old string over `1-knowledge-and-evidence-core`, `2-product-and-commercial-core`, `5-experience-engine`, `public`: expect 0.
3. `npm run render:web-content && npm run render:llms`; keep only files with a changed line other than `generated_at`.
4. Append `scripts/test/meta-length.test.mjs` to the `test:schema` chain in `package.json` (it is written and verified red on the 13 current offenders; it is NOT in the chain yet, so CI is not broken).
5. `test:review-schema`, `test:schema`, `validate:schema`; commit; push after the usual deploy checks; verify live `<title>` and meta description on the 10 routes.
