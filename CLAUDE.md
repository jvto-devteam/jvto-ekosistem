# jvto-ekosistem

JVTO's source-of-truth data workspace. Not a user-facing app: it holds versioned
JSON for knowledge, products, bookings and operations, renders website/schema
outputs from it, and serves everything over a small HTTP API that `jvto-web`
reads at request time.

## Commands

Node ≥18, ESM (`"type": "module"`). No lint, no build step for the data itself.

```bash
npm start                       # server.mjs on PORT (default 4178)
npm run watch:web-content       # re-render when a *.source.json changes
npm run render:web-content      # sources → website/schema outputs, manifests, feeds
npm run render:llms             # feed → public/llms.txt (always AFTER render:web-content)
npm run validate:schema         # checks json-ld/pages against contracts/schema-route-groups.json

npm run test:schema             # also test:review-schema, test:booking-sync,
                                #      test:live-audit
node scripts/test/<path>.test.mjs   # single test file; exits non-zero on first failed assert

npm run sync:booking:dry-run    # every sync:* has a :dry-run twin; use it locally
```

CI (`deploy-vps.yml`) runs `test:review-schema && test:schema`, then
`render:web-content`, then asserts the route count (53 CMS routes since 2026-12-08, 55 before; + one per
`reviews.json` record + one per `*.product-contract.json`). A render change that
adds or drops a CMS route fails the deploy until that number is updated.

## Architecture

**Five domain folders** (numbered prefixes are the boundaries, per README):
`1-knowledge-and-evidence-core` (public facts, credentials, CMS page sources),
`2-product-and-commercial-core` (product contracts, pricing, itineraries),
`3-booking-and-journey-core` and `4-operations-core` (booking/ops state, sync-written),
`5-experience-engine` (generated outputs only — never a competing source of truth).
`archive/` holds raw upstream snapshots that syncs diff against.
`schemas/` holds JSON Schemas + templates for the domain record shapes.
`docs/` holds dated audits and decision reports (historical).
`state/` holds `goals.json`, `PLAN.md`, `handoff-*.md` and `qa/` evidence.
`public/` holds `llms.txt` and `uploads/`.

**Render pipeline.** `scripts/render-web-content-sources.mjs` reads
`*.source.json` from the eleven `SOURCE_DIRS` under core 1, composes JSON-LD
graphs via `scripts/lib/build-*.mjs` + `schema-contract.mjs` (Organization,
Person, police authority, TouristTrip for PDPs), and writes
`5-experience-engine/{public-website,json-ld/pages,manifests,knowledge-feed}`.
Output filenames are the route with `/` → `__` (`/tours/from-bali/x` →
`tours__from-bali__x.*`). `route-output-index.json` is the route registry that
the deploy count check, `validate:schema`, and jvto-web revalidation all read.
Sources are edited directly as JSON (Tina was retired, decision `tina-retired`).

**Serving.** `server.mjs` (zero deps) exposes `/api/tree`, `/api/file?path=`,
`/api/website/page`, `/api/website/routes`, `/api/schema/page`, `/llms.txt`,
`/health`, plus `/uploads/*`. Production is PM2 on a VPS at
`ekosistem.jvto.me` (moved from `ekosistem.javavolcano-touroperator.com`, which no longer resolves, 2026-11-30). After deploy, CI waits for
`/api/file` to return 200, then POSTs every route in the index (plus
`destination-knowledge/*.content.json` slugs) to jvto-web's revalidate endpoint.
A content change here is not live on the website until that revalidation runs.

**Single author.** Visitor-visible text, numbers, names and prices are authored here and only here;
`jvto-web` renders them and shows nothing when data is missing (decision `web-renders-never-authors`).
After every deploy, `scripts/verify-live-parity.mjs` fetches each live route and fails the run if its
`answerFirst` (or a tour's name, day titles and From price) is not on the page; a route may be excused
only with a written reason in `scripts/verify-live-parity.allow.json`.

**Deploy modes.** The *Classify deployment mode* step picks **fast** (rsync only
the source dirs and core-5 outputs) when every changed file matches its
allowlist, otherwise **full** (`npm ci`, full rsync, PM2
reload). See the Workflows section below for the two-edit rule.

**Sync jobs** (daily/weekly cron; booking also fires on `repository_dispatch`):

| Script | Upstream | Writes |
|---|---|---|
| `sync-booking-data.mjs` (workflow DISABLED 2026-10-14, decision `booking-sync-disabled`) | new-backoffice booking-overview API + legacy booking details | `archive/*-snapshot`, cores 2–5 via `run-generators.mjs` |
| `sync-google-reviews.mjs` | Google Business Profile API | `reviews.json` + `review-platforms.json`, then workflow re-renders |
| `verify-evidence-hashes.mjs` | jvto-web checkout at `JVTO_WEB_PATH` | with `--write`, stamps verified hashes into `verify-jvto-assets-inventory.json` and related evidence files |

`graph-integrity-live.yml` runs a checker that lives in `jvto-devteam/jvto-ops`,
not this repo.

---

# Working rules (owner's standing instructions, apply in every session)

- **Read the latest handoff first.** At session start read the newest
  `state/handoff-*.md` before asking the owner anything about project state.
  It lists what is open, each item's exact status, and the commands that verify it.
- **Then read `state/PRIORITIES.md`** — the canonical, ranked SEO/AI-visibility priority list (P0–P5, goals G1–G17,
  owner-decision queue OD1–OD7, already-decided table; mirrored in `state/goals.json` `priorities[]`). Read it before
  asking the owner anything about priorities.
- **Then read `state/owner-preferences.md`** — how the owner wants work explained and decided: plain Indonesian,
  options scored by priority/impact/risk/recovery energy, and a decision instead of another question.
- **Look before you ask.** Before asking the owner, check whether the answer is in
  `state/goals.json`, `git log`, or can be verified with grep/curl. Ask only for a real
  owner preference, never for a fact that can be looked up.
- **Verify with a tool before concluding.** Do not assume, then build on it. A wrong
  assumption at the start is the most common cause of rework in this repo.
- **Findings with real impact do not stop at a report.** For a data leak, a live bug,
  or harm to a third party, prepare an execution plan ready to run: steps, files,
  how to verify, how to undo. The owner should only have to approve once.
- **Exception: hold the final execution.** If the action is irreversible AND touches a
  third party's personal data, legal evidence, or published content that is itself
  evidence (for example a document that carries a third party's identifiers), still prepare
  the full plan but wait for the owner's approval before the last step.
- Commit and push to `main` still need the owner's approval every time: a push deploys
  to production.
- **Main task of website work in this repo: weave, stitch and maximise ALL the evidence
  that exists and that the owner supplies, for readers and for AI (exposure, E-E-A-T).**
  Do not select, drop or delete evidence, and do not label it "does not exist" or "not
  proven". Judge by what can still be done with it: link it to its document, derive counts
  and years from the corpus, state it in the graph (`@id`, `sameAs`, `memberOf`,
  `citation`, `Review`), put it beside its source, and use the right technique, skill and
  tool for each piece. Where a document is missing, add an open slot for it
  (`state/goals.json` backlog or a null slot in `people.json`) and keep the owner's wording
  live; never replace it with a weaker sentence. Decide and execute; do not stop at a
  list of caveats. Only text that is plainly wrong against a source the owner themselves
  recorded (a number that two of the owner's files contradict) is corrected, and the
  correction is reported in one line.

# Working notes

Conventions and traps in this repo. Every entry below was paid for by a real
mistake or a real debugging session; read it before writing code here.
Sync-script idioms live in `scripts/CLAUDE.md` and workflow/deploy traps in
`.github/CLAUDE.md`; each loads when you work under that directory.

## Content pipeline

- `npm run render:web-content` reads **only** `*.source.json`, and it **deletes
  then rewrites** every `*.website-output.json`, `*.schema-output.json`, the
  knowledge feed, and `5-experience-engine/manifests/*`. Hand-patching any of
  those is erased on the next run.
- `public/llms.txt` comes from a separate command, `npm run render:llms`, which
  consumes the feed the previous step produces. **Order is mandatory:
  `render:web-content` first, then `render:llms`.** Never the reverse.
- Hand-authored and rendered by nothing: `organization.json`, `credentials.json`,
  `narrative-claims.json`, `destination-knowledge/*.json`,
  `tour-products/*.product-contract.json`, `4-operations-core/**`. Exception since
  2026-11-30 (Wave 2): `destination-knowledge/<slug>.content.json` is also read by
  `generate-destination-schema.mjs`, which writes the pillar's JSON-LD.
  `trust-claims.json` is hand-owned here (the nightly llm-wiki sync was removed 2026-10-11, decision
  `llm-wiki-link-cut`); nothing overwrites it. `trust-claims-integrity.test.mjs` guards it.
  The migration originals (old `.md`/`.json` beside each `*.source.json`, including the whole
  `faqs/` folder) were deleted 2026-10-10; `no-retained-originals.test.mjs` fails if one returns.
- Homepage section order and presence is `content.payload.layout` in `home/index.source.json`
  (decision `home-layout-owned-by-ekosistem`). Every layout id needs a `payload.sections` object, and
  `{TOKENS}` in section text must be ones jvto-web resolves; `home-source-integrity.test.mjs` checks both.
  Add a new field first and let jvto-web move to it: never turn an existing live field into a `{TOKEN}`
  while the web still prints it raw.
- One fact, one home: `npm run check:single-home` (`scripts/check-single-home.mjs`, add `-- --list` to see groups) compares the sources of each page family and fails on a NEW sentence or topic printed on two pages. Each family has a baseline in `scripts/test/single-home-baseline*.json` that may only shrink (now: policies 1, all others 0; `single-home-families.test.mjs` guards it). `--within-file` is the same check across fields of one file. Each travel-guide page has ONE name, `meta.navLabel`/`meta.navOrder` in its own source; nothing else types it. `meta.scope.answers` is internal; since Wave 2 (2026-11-30) the renderer copies `meta.scope.notHere` as `page.notHere` and derives `page.applicableTours` from `meta.appliesTo` (`scripts/lib/guide-links.mjs`; labels in the hub's `headings.guideEdges`), and jvto-web renders both; `travel-guide-source-shape.test.mjs` holds the shape. `--cross-family` compares pillar answer blocks with the guides (baseline `single-home-baseline.cross-family.json`, 0 since Wave 3). Wave 2 validators in `test:schema`: `answer-block-claim-refs` (claimRefs resolve, NO_CLAIM list shrink-only, `firstHand` needs `field-observations/observations.json`, `queryOwner` is a route the block links), `link-graph` (`scripts/check-link-graph.mjs`, R §8.3; gaps baseline shrink-only), The Indonesian overlays and their `i18n-source-hash` guard were removed 2026-12-08 (decision `english-only-no-id-locale`): the site is English only; do not build an Indonesian version again without the owner's word.
- Generated files carry a fresh `generated_at` on **every** run, so re-rendering
  always produces a diff even when nothing changed. Before committing a render,
  check whether the diff is content or only timestamps — a timestamp-only commit
  triggers a deploy for nothing.

## Fix at the source layer, then regenerate

When a merge conflicts in generated files, do not hand-merge them. Take either
side, then re-run the pipeline in its required order so everything is rebuilt
from the merged sources. A merge from `main` typically conflicts in 200+
`schema-output.json` files and zero source files; that is the normal shape.

## Testing

- `node:assert/strict`, no runner, no framework. Bare `{ }` blocks per scenario,
  inline fixtures using real production values, and a final
  `console.log("<file>.test.mjs: all assertions passed")`.
- **Every new test file must be appended by hand to the `&&` chain** in the
  relevant `test:*` script in `package.json`. Nothing globs them.

## Data rules

- **Separate a historical record from a current assertion.** `superseded_unit:
  "Ditpamobvit"` and `superseded_number: "SE.1658/KSA.9/2024"` are *correct* —
  they record what was replaced. Only a present-tense claim carrying a retired
  term is a regression. A grep that does not make this distinction reports false
  positives; `scripts/test/trust-claims-integrity.test.mjs` encodes the
  correct check.
- **Ijen health screening is mandatory for every guest** (conditional framing retired 2026-07-06).
  No "when required", "where applicable", or "if thresholds apply" framing.
  The one legitimate exception is
  `4-operations-core/trip-readiness/readiness-signals.json`, which distinguishes
  Ijen from non-Ijen routes.
- The credit product is **"Lifetime Package Credit"**. "Travel Credit" and
  "Lifetime Travel Credit" are retired.
- **SE.1658 and SE.35 are different instruments.** SE.1658 reopens the crater;
  SE.35 is what the health-certificate requirement rests on, corroborated by
  TIMES Indonesia, detikJatim and Liputan6. Never publish a validity window for
  the surat sehat — no source states one.
- Some source files store the same prose twice (a `body_md` block and a
  structured block). Edit both copies.
- **A tour contract's `lastReviewed` is its sitemap lastmod and WebPage `dateModified`** (since 2026-12-07;
  `effective_date` stays the 2026-08-07 data-extraction date). Set it to today in the same commit as any edit
  that changes what the PDP shows or emits; a hub's `meta.lastReviewed` (and its `payload` twin) likewise.
- **A page's description is `meta.description`, its summary `meta.summary`; edit nothing else.**
  The renderer derives `seo.description`, and jvto-web falls back from `payload.frontmatter` to
  `seo`/`page`. `seo.description` exists only as an *override* with different wording;
  `no-duplicate-source-strings.test.mjs` fails if it (or a payload copy) repeats the meta text.

## trust-claims.json and the llm-wiki link (cut 2026-10-11)

- This repo has no connection to the `sambuko82/llm-wiki` repo any more: no sync script, no workflow,
  no snapshot, no `repository_dispatch` listener. Do not add one back; a wrong wiki figure used to
  re-enter the public `trust-claims.json` every night. Edit claims here, with sources.
- `trust-claims.json` is a composition of `claims[]` + `aeoSnippets[]` + `faq[]`; keep all three.
- The `{PACKAGE_COUNT}` token in claim C2 is frozen by owner decision: change it only on the owner's word.
  `legal_incorporation_year` is `null` (owner withdrew the 2016 year on 2026-09-22): no PT
  incorporation year is asserted anywhere.

## Verifying "is this symbol used anywhere?"

**Do not answer this with grep.** Four separate greps gave four wrong answers in
one session: one excluded the defining file, one missed multi-line `import`
blocks, one missed single-line ones, and one reported three live functions as
dead because they are imported under `as` aliases. Acting on that last result
would have deleted the core of the sync.

Parse the `import` blocks and normalise aliases before concluding anything is
unused. The same discipline applies to any "does X appear anywhere" question
where a wrong answer causes a deletion.

## Read the contract before building against it

A past sync implementation shipped generators writing to directories that do not
exist, behind a gate that skipped half the checks the upstream manifest's own
`failure_rule` demanded. All of it was avoidable by opening the manifest first.
When a plan describes an external contract, open the contract — the plan may be out of date or simply wrong.

## Pedoman menulis kode

Pedoman perilaku (Think Before Coding, Simplicity First, Surgical Changes, Goal-Driven Execution) dimuat dari `~/.claude/CLAUDE.md` di setiap sesi. Salinan lokal dihapus 2026-11-21 karena identik (diverifikasi: 61 baris sama); jangan disalin ke sini lagi.

## Sesi dua repo

Sesi yang menyentuh jvto-ekosistem dan jvto-web memakai `state/two-repo-session-card.md` (folder induk, lima langkah awal, urutan push). Setiap hook memakai path absolut dan menemukan repo dari lokasi skripnya sendiri (bukan dari folder sesi); terbukti hidup dari sesi yang dimulai di kedua folder (2026-11-22). Folder awal sesi bebas.

Setiap permintaan baru: terapkan skill `jvto-dua-repo` (baca niat, satu tujuan = kerjakan, 2+ tujuan = Kartu Pilihan; temuan = perbaiki atau tulis `state/fix-ready/`; tutup dengan blok SESI BERIKUTNYA). Peta: `D:/jvto-ekosistem/state/two-repo-map.md`; yang sudah pernah dieksplorasi: `D:/jvto-ekosistem/state/explored.md`. Memori pemilik satu untuk kedua repo (folder `D--jvto-ekosistem`).
