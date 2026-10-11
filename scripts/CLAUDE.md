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
- **Never fold one sync's generators into another's runner.** `run-generators.mjs` belongs to
  booking-sync; wiring another job into it made every booking sync rewrite unrelated artifacts.
- **Never hash a field the producer restamps** (a `compiled_at`-style timestamp): fingerprint the
  inputs and outputs instead, or the nightly job commits noise forever.
- Module constants stay **private**. `sync-booking-data.mjs` declares
  `const MASS_REMOVAL_THRESHOLD = 0.3` without exporting it; export only what
  another module or a test actually imports.
