# EEAT/YMYL release — order, checks, rollback

Branch `codex/eeat-ymyl-evidence-amplification` in both repos. Nothing pushed as of 2026-11-09.

| Repo | Production before | Branch head | Commits since program start |
|---|---|---|---|
| jvto-ekosistem | `origin/main` 0e51f5af | ee0e5977 | 15 since 09742d71 |
| jvto-web | `origin/live` 58999fa7 | c4c30e4c | 11 since 38cc499d |

`origin/main` (0e51f5af, weekly hash verification 2026-11-09) is not in the ekosistem branch yet. Merge it locally first. Generated files may conflict: take either side, then `npm run render:web-content && npm run render:llms && npm run render:evidence-amplification` and rerun the tests.

## Release order (only after owner sign-off)

1. `git fetch --all` in both repos. `gh run list` in both: no run `in_progress`.
2. **Ekosistem:**
   - Merge the branch into `main` locally, run `npm run test:review-schema && npm run test:schema && npm run validate:schema`, then push `main`.
   - Wait for `deploy-vps.yml` to finish green (route count, revalidation, `verify-live-parity`).
   - Smoke test: `curl -sI https://ekosistem.javavolcano-touroperator.com/health` returns 200, and `/api/file?path=5-experience-engine/evidence-amplification/evidence-registry.output.json` returns 200 (new allowlist line).
3. Wait for the ekosistem deploy to finish completely (both repos deploy to the same VPS).
4. **Web:**
   - Merge the branch into `live` locally, run `npx tsc --noEmit && npm run build && npm run validate schema && npm run validate routes && npm run test:stale`, then push `live`. Wait for `deploy.yml`.
   - Smoke test: `curl -sI https://javavolcano-touroperator.com/` returns `HTTP/2 200`.
   - Run `npm run verify:live -- --sitemap` as a full sweep and compare it with `state/qa/baseline-2026-11-09/verify-live-sitemap.txt` (334/334).
   - Spot checks on the live site:
     - `/tours/from-surabaya/bromo-2d1n` has no "medical checkup covered".
     - The footer police tile reads "Tourist Police-Led".
     - Search for "Ijen screening" returns `/travel-guide/ijen-health-screening` first.
     - The PDP review widget shows "Based on 63 reviews · 44 shown here" and no second score; the only public score stays Google Maps.
     - `/api/file?path=5-experience-engine/evidence-amplification/evidence-registry.output.json` returns 403 and the `.public.output.json` file returns 200.
5. Measure AI visibility again with `node scripts/ai-visibility.mjs --live` and compare with the baseline (30/30, 50/50).

## Rollback

| What broke | Command | Effect |
|---|---|---|
| Web only | `git -C D:/jvto-web revert -m 1 <merge-commit-on-live>` then push `live` | Previous renderer; ekosistem data stays (web ignores new fields: G3) |
| Ekosistem data | `git -C D:/jvto-ekosistem revert -m 1 <merge-commit-on-main>` then push `main` | Deploy re-renders from the previous sources and revalidates every route on jvto-web |
| Both | Revert web first, wait for deploy, then revert ekosistem | Same order as release, reversed |

Do not use `reset --hard` on `main`/`live`. A revert keeps the history and triggers the normal deploy.

## Not covered by the local gate

- FAQ/schema fallback path (`JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9`): not run this session.
- Email duplicates (DUP-EXACT) flagged locally on /contact, /policy, /policy/inclusions-exclusions and /why-jvto/our-team come from Cloudflare email obfuscation in production. The local server prints the address in clear; production shows 0. Environment artefact, not a regression.
- One new Turbopack tracing warning, `src/lib/ecosystemContent/evidenceRegistry.ts:28` (same pattern as `evidenceLedger.ts:102`).
