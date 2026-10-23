# AI / search visibility baseline (2026-10-23)

Three measures, each repeatable. Compare like with like; do not read a change from a single day.

| Measure | File | How to repeat | What it shows |
|---|---|---|---|
| Evidence reachability (mechanical) | `reach-before-git-50f9fe9f.json`, `reach-after-git-HEAD.json`, `reach-live-2026-10-23.json` | `node scripts/ai-visibility.mjs --live --out=...` (or `--git=<ref>`) | For each of 30 questions, whether the evidence (document hash, number, name) is in the JSON-LD of the page that should answer it. Before = EKO outputs at 50f9fe9f (web-built nodes not included), after = EKO outputs at HEAD, live = the site. |
| Web search (external) | `web-search-baseline-2026-10-23.json` | same 30 queries in `prompts.json`, WebSearch standard mode | Whether JVTO's own domain is in the results and who answers instead. |
| Google Search Console (external) | `gsc-baseline-2026-10-23.json` | `gsc_search_analytics` for the same two windows shifted 4-8 weeks forward | Clicks, impressions, position by page and query. Both baseline windows precede the first change (2026-10-22). |

Result on 2026-10-23: reachability 35/46 needles (17 of 27 measurable questions fully answerable) at 50f9fe9f, 44/46 (25 of 27) at HEAD, 49/50 (29 of 30) live. Web search: JVTO's own domain appears in 0 of 30 results; Trustpilot and TripAdvisor pages about JVTO and third-party guides answer instead. Search Console: 9,505 impressions / 279 clicks in the 28 days to 2026-09-23, 7,031 / 193 in the 27 days to 2026-10-20 (mostly branded queries).

Not measured: how any AI assistant answers these questions (no access to ChatGPT, Perplexity or Gemini from this environment). Reachability is a precondition, not proof of effect.
