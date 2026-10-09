# scripts/ notes

Moved here from the root CLAUDE.md so they load only when working under `scripts/`.
Text is unchanged.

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
