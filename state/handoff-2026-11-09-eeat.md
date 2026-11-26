# Handoff 2026-11-09 — EEAT/YMYL evidence amplification

Plan: `C:\Users\JAVA VOLCANO\.claude\plans\sebelum-kita-meklanjutkan-aku-wobbly-wirth.md`. Earlier context is in `docs/eeat-ymyl-handoff.md`.

## Status

> **Koreksi 2026-11-26 [terukur]:** "Not pushed" di bawah tidak berlaku lagi untuk web: `c4c30e4c` adalah leluhur HEAD jvto-web (`git merge-base --is-ancestor c4c30e4c HEAD` = benar), jadi WS1–5 sudah tayang di web. Commit ekosistem `ee0e5977` tidak bisa diresolusi di clone ini (dangkal); keluaran publik registri bukti/klaim yang dibuatnya sudah diizinkan `/api/file` (`scripts/test/server-file-access.test.mjs`). Prioritas lanjutan: `state/PRIORITIES.md`.

Workstreams 1–5 are done locally and merged into `codex/eeat-ymyl-evidence-amplification`: ekosistem ee0e5977, web c4c30e4c. **Not pushed.** The next step is Tahap 6, the release, which needs owner sign-off. The steps are in `docs/release/rollback-eeat.md`.

| Piece | Branch merged | Result |
|---|---|---|
| WS1 defects | in branch | navbar overlap fixed, search modal fixed, search relevance 8/8, Instant Book waits for hydration, non-Ijen scoping, footer tiles from SSOT, Trustpilot header from SSOT (`state/qa/ws1-acceptance.md`) |
| S-PROOF | `codex/eeat-proof` | `EvidenceCard`, `ResponsibilityTimeline`, `ReviewedLabel`; evidence and claim registry served on `/api/file` |
| S-EXT | `claude/elastic-bhabha-0bb31e` | `state/external-parity/diff-2026-11-09.json`, `external-drafts/*.md` for 5 channels |
| S-CREW | `codex/eeat-crew` / `eeat-crew` | 11/11 operational profiles; `/why-jvto/our-team` operations table grouped by role |
| S-CORE | `codex/eeat-core` / `eeat-core` | 14 trust routes plus the homepage rewritten; claim coverage 502/502 paragraphs; `state/qa/core-trust-matrix.md` |
| S-PDP | `claude/competent-raman-56b6c9` / `eeat-pdp` | `state/qa/pdp-matrix.json` 17/17; `route-scope.test.mjs` |
| Tahap 5 | in branch | checkout shows the Ijen health requirement (Ijen trips only); `search_open` and `search_result_click` events |
| Trustpilot | in branch | SSOT 4.8 / 63 (observed 2026-11-09; previously 4.7 / 61) |

## Measured gate (local, `next start` :3100 against local ekosistem :4178)

- **Ekosistem:** `test:schema`, `test:review-schema` and `validate:schema` all pass (330/330). `check:single-home` reports 0 new overlaps.
- **Web build:** `tsc` 0 errors; build 107/107 pages.
- **Web tests:** `tour-audience-fit`, `tour-schema`, `checkout-pricing`, `crew-graph`, `tour-booking-terms`, `no-new-fallback`, `stale`, `search-relevance` and `evidence-components` all pass with 0 fails. `validate schema` and `validate routes` pass.
- **Browser sweep:** 18 routes × 390/768/1440 px: horizontal overflow 0; "Tourist Police-Led" present on all 18; banned phrases 0; 67 internal links, 0 broken.
- **`audit:render-quality`:** local 296 vs production 291. The 6 new findings are 4 email artefacts and 2 new synced reviews (existing NAMING class).

## Adversarial review (2026-11-09): findings and fixes

| Finding | Fix |
|---|---|
| The PDP review widget printed a Trustpilot score as a second public rating | Header shows the review count only. The score lives in the TrustBar. |
| Web-typed labels ("Named in reviews at", "training", "shown here") | Moved to `our-team.source.json pageContent.crewCard` and `tour-detail-copy.json reviewsWidget` |
| `/api/file` served the full registries, including the internal-only personal-data sample, wiki/raw paths and prohibited-wording lists | Generator writes `*.public.output.json` projections. Only those are allowlisted; the full files return 403. Guarded by tests. |
| The fitness sentence mentioning the physician could land on a non-Ijen trip | `audience-fit.test.mjs` fails if a non-Ijen trip's difficulty selects an Ijen/medical sentence |
| `/api/product` lost the Ijen passport requirement | `sync-audience-fit` adds "Bring a printed passport copy for the Ijen permit." to all 13 Ijen routes, and only those (tested) |
| The live Trustpilot description names unpublished crew member Pras | External surface: the owner pastes `external-drafts/trustpilot.md` |

## Open items (what is still needed, and where)

- External platforms: the drafts in `external-drafts/` are ready to paste.
  - TripAdvisor still lists the business in Surabaya; it should be Bondowoso.
  - The Trustpilot profile text carries superlatives and names the unpublished crew member Pras.
- The FAQ fallback-path check is in the release step.
- `evidence-components` is not in `ci.yml` (workflow edits are not allowed).
- The jvto-web hooks did not run in this session (it started from the ekosistem folder); `tsc` was run by hand.
