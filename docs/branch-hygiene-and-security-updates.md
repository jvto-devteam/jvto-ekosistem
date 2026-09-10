# Branch hygiene and security updates

## Branch naming

- `feature/...`
- `fix/...`
- `chore/...`
- `security/...`

## Branch lifecycle

- Keep `main` as the only long-lived working branch.
- Treat `copilot/*` branches as exploratory unless they are explicitly needed.
- Review any branch that has been inactive for more than 30 days.
- Delete branches after merge unless there is a clear reason to keep them.

## Security updates

- Dependabot runs weekly for npm updates.
- Production and development dependency updates are grouped to reduce noise.
- Security advisories should be handled before routine maintenance updates.
- Patch updates can be merged quickly when CI is green; larger updates should be reviewed normally.

## Repository settings

Branch protection for `main` must still be enforced in GitHub settings:

- require PR review,
- require status checks,
- block direct pushes,
- delete branches after merge.
