# .github/ notes

Moved here from the root CLAUDE.md so they load only when working under `.github/`.
Text is unchanged.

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
