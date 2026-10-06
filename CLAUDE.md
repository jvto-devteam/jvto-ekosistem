# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# jvto-ekosistem

JVTO's source-of-truth data workspace. Not a user-facing app: it holds versioned
JSON for knowledge, products, bookings and operations, renders website/schema
outputs from it, and serves everything over a small HTTP API that `jvto-web`
reads at request time.

## Commands

Node ≥18, ESM (`"type": "module"`). No lint, no build step for the data itself.

```bash
npm start                       # server.mjs on PORT (default 4178)
npm run cms:dev                 # TinaCMS + server; cms:dev:auto also runs the source watcher
npm run render:web-content      # sources → website/schema outputs, manifests, feeds
npm run render:llms             # feed → public/llms.txt (always AFTER render:web-content)
npm run validate:schema         # checks json-ld/pages against contracts/schema-route-groups.json

npm run test:schema             # also test:review-schema, test:booking-sync,
npm run test:llm-wiki-sync      #      test:live-audit
node scripts/test/<path>.test.mjs   # single test file; exits non-zero on first failed assert

npm run sync:booking:dry-run    # every sync:* has a :dry-run twin; use it locally
```

CI (`deploy-vps.yml`) runs `test:review-schema && test:schema`, then
`render:web-content`, then asserts the route count (51 CMS routes + one per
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

**Render pipeline.** `scripts/render-web-content-sources.mjs` reads
`*.source.json` from the eleven `SOURCE_DIRS` under core 1, composes JSON-LD
graphs via `scripts/lib/build-*.mjs` + `schema-contract.mjs` (Organization,
Person, police authority, TouristTrip for PDPs), and writes
`5-experience-engine/{public-website,json-ld/pages,manifests,knowledge-feed}`.
Output filenames are the route with `/` → `__` (`/tours/from-bali/x` →
`tours__from-bali__x.*`). `route-output-index.json` is the route registry that
the deploy count check, `validate:schema`, and jvto-web revalidation all read.
Tina (`tina/config.ts`) edits the same `*.source.json` files.

**Serving.** `server.mjs` (zero deps) exposes `/api/tree`, `/api/file?path=`,
`/api/website/page`, `/api/website/routes`, `/api/schema/page`, `/llms.txt`,
`/health`, plus the Tina admin under `/admin`. Production is PM2 on a VPS at
`ekosistem.javavolcano-touroperator.com`. After deploy, CI waits for
`/api/file` to return 200, then POSTs every route in the index (plus
`destination-knowledge/*.content.json` slugs) to jvto-web's revalidate endpoint.
A content change here is not live on the website until that revalidation runs.

**Deploy modes.** The *Classify deployment mode* step picks **fast** (rsync only
the source dirs and core-5 outputs) when every changed file matches its
allowlist, otherwise **full** (`npm ci`, `cms:audit`, Tina build, full rsync, PM2
reload). See the Workflows section below for the two-edit rule.

**Sync jobs** (daily/weekly cron; booking and llm-wiki also fire on `repository_dispatch`):

| Script | Upstream | Writes |
|---|---|---|
| `sync-booking-data.mjs` | new-backoffice booking-overview API + legacy booking details | `archive/*-snapshot`, cores 2–5 via `run-generators.mjs` |
| `sync-google-reviews.mjs` | Google Business Profile API | `reviews.json` + `review-platforms.json`, then workflow re-renders |
| `sync-knowledge-from-llm-wiki.mjs` | `sambuko82/llm-wiki` checkout at `LLM_WIKI_PATH` | `archive/llm-wiki-snapshot`, `trust-claims.json` |
| `verify-evidence-hashes.mjs` | jvto-web checkout at `JVTO_WEB_PATH` | with `--write`, stamps verified hashes into `verify-jvto-assets-inventory.json` and related evidence files |

`graph-integrity-live.yml` runs a checker that lives in `jvto-devteam/jvto-ops`,
not this repo.

---

# Working rules (owner's standing instructions, apply in every session)

- **Read the latest handoff first.** At session start read the newest
  `state/handoff-*.md` before asking the owner anything about project state.
  It lists what is open, each item's exact status, and the commands that verify it.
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
  evidence (for example the SIP document in `sip-document-personal-data`), still prepare
  the full plan but wait for the owner's approval before the last step.
- Commit and push to `main` still need the owner's approval every time: a push deploys
  to production.

# Working notes

Conventions and traps in this repo. Every entry below was paid for by a real
mistake or a real debugging session; read it before writing code here.

## Content pipeline

- `npm run render:web-content` reads **only** `*.source.json`, and it **deletes
  then rewrites** every `*.website-output.json`, `*.schema-output.json`, the
  knowledge feed, and `5-experience-engine/manifests/*`. Hand-patching any of
  those is erased on the next run.
- `public/llms.txt` comes from a separate command, `npm run render:llms`, which
  consumes the feed the previous step produces. **Order is mandatory:
  `render:web-content` first, then `render:llms`.** Never the reverse.
- Hand-authored and rendered by nothing: `organization.json`, `credentials.json`,
  `narrative-claims.json`, `trust-claims.json`, `destination-knowledge/*.json`,
  `tour-products/*.product-contract.json`, `4-operations-core/**`, `faqs/*.json`.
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

## Sync scripts (Idiom A)

`scripts/sync-booking-data.mjs` is the model. Export
`runSync({dryRun, now, archiveRoot, ...injectedIO})` with every I/O dependency
injectable, build paths from `archiveRoot` (never `__dirname`), `throw` rather
than `process.exit`, and end with the main-module guard.

- **A dry run and a no-change run must write zero bytes** so the workflow's
  git-status check finds nothing and makes no empty commit.
- **Never fold one sync's generators into another's runner.** `run-generators.mjs`
  belongs to booking-sync; llm-wiki has its own under
  `scripts/lib/llm-wiki-sync/`. Wiring them together made every booking sync try
  to load an llm-wiki snapshot, and rewrote ten booking artifacts on every
  llm-wiki sync.
- **Never hash a field the producer restamps.** The llm-wiki manifest carries
  `compiled_at`, refreshed on every compile even when inputs are identical.
  Fingerprint `input_hashes` + `outputs` instead, or the nightly job commits
  noise forever.
- Module constants stay **private**. `sync-booking-data.mjs` declares
  `const MASS_REMOVAL_THRESHOLD = 0.3` without exporting it; export only what
  another module or a test actually imports.

## Workflows

- **`actions/checkout` rejects any `path` outside `$GITHUB_WORKSPACE`.**
  `path: ../sibling-repo` fails with *"Repository path ... is not under ..."*.
  Check the second repo out into a gitignored subdirectory instead and point the
  script at it via an env var.
  Preseden di repo ini: `verify-evidence-hashes.yml` pernah mati karena persis
  ini. Sudah diperbaiki di `ed19f4fa` (2026-08-26) — workflow checkout ke
  `.jvto-web` di dalam workspace dan meneruskan `JVTO_WEB_PATH`; script memakai
  env itu dan menyisakan jalur sibling sebagai fallback lokal. Pola perbaikannya
  di sana yang dipakai kalau kasus serupa muncul lagi. Diverifikasi 2026-09-02.
- Sync workflows run on **stock Node with zero dependencies — no `npm ci`**.
- **`deploy-vps.yml` needs two edits, not one**, when a job writes new paths:
  add them to `paths-ignore` **and** to the `case` allowlist in the
  *Classify deployment mode* step. Miss the second and the commit falls through
  to `*)` = full deploy, which `cancel-in-progress: true` can use to kill a
  legitimate deploy in flight.
- A scheduled workflow proves nothing until it has actually run. Trigger it with
  `workflow_dispatch` and read the step results before calling it done.

## Data rules

- **Separate a historical record from a current assertion.** `superseded_unit:
  "Ditpamobvit"` and `superseded_number: "SE.1658/KSA.9/2024"` are *correct* —
  they record what was replaced. Only a present-tense claim carrying a retired
  term is a regression. A grep that does not make this distinction reports false
  positives; `scripts/test/llm-wiki-sync/anti-regression.test.mjs` encodes the
  correct check.
- **Ijen health screening is mandatory for every guest** (retired 2026-07-06).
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

## llm-wiki sync specifics

- The upstream manifest lists `people.json`, `policies.json`, `destinations.json`,
  `products.json`, `operational.json` under `unmanaged_files`. **They are not
  compiler output and must never be synced.** Only the six artifacts in
  `sync_contract.required_files` are in scope.
- `trust-claims.json` is a **composition** of `claims.json` + `aeo-snippets.json`
  + `faq.json`. Overwriting it from `claims.json` alone deletes the
  `aeoSnippets[]` and `faq[]` blocks.
- **Evidence ids do not join on `proof_id`**, despite what the handoff says.
  Only one of the three documented pairs shares a spelling. The mapping is the
  explicit table in `scripts/lib/llm-wiki-sync/evidence-map.mjs`; its test fails
  loudly if either side renumbers.
- One field is frozen at its downstream value by owner decision and reported
  to `archive/llm-wiki-snapshot/conflicts.json`: the `{PACKAGE_COUNT}` token. Do
  not let a sync resolve it. The 2016 PT incorporation year was frozen too until
  2026-09-22, when the owner withdrew it: `legal_incorporation_year` is now `null`
  on both sides and no PT incorporation year is asserted anywhere.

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

The first llm-wiki sync implementation shipped eight generators writing to
directories that do not exist, five of them for files the upstream manifest
explicitly marks unmanaged, behind a gate that skipped two of the four checks the
manifest's own `failure_rule` demands. All of it was avoidable by opening
`_manifest.json` first. When a plan describes an external contract, open the
contract — the plan may be out of date or simply wrong.
