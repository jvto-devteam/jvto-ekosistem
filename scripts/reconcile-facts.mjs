// Which copy of a fact is wrong? Compares every registered fact against all other places that state it.
//
//   node scripts/reconcile-facts.mjs [--web=../jvto-web]    (web is scanned when that folder exists)
//
// Exit 1 on any copy that differs from its canonical home. STALE-COPY: fix the copy (or tokenise it).
// REVIEW: the copy changed after the canonical file; confirm the true value first, update the canonical home,
// then fix the others. A canonical value older than its maxAgeDays is reported as "re-verify" (not an error).
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { reconcile } from "./lib/reconcile-facts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const defaultWeb = path.resolve(root, "..", "jvto-web");
const webRoot = args.web === "none" ? null : path.resolve(root, args.web ?? defaultWeb);

const result = reconcile({ root, webRoot: webRoot && existsSync(webRoot) ? webRoot : null });
console.log(`facts: ${result.facts}; files scanned: ${result.scanned}; web scanned: ${webRoot && existsSync(webRoot) ? "yes" : "no"}`);
for (const u of result.unresolved) console.log(`UNRESOLVED ${u.id}: ${u.why}`);
for (const s of result.stale) console.log(`re-verify ${s.id}: canonical verified ${s.verifiedAt} (${s.ageDays} days, limit ${s.maxAgeDays}) at ${s.reverifyAt}`);
for (const d of result.derived) console.log(`derived ${d.id}: found ${d.found}, canonical ${d.canonical}  ${d.where}  (${d.note})`);
for (const c of result.conflicts) {
  console.log(`${c.verdict} ${c.id} (tier ${c.tier}): found ${c.found}, canonical ${c.canonical}  ${c.where}  [copy changed ${c.copyChanged}, canonical changed ${c.canonicalChanged}]`);
}
console.log(result.conflicts.length || result.unresolved.length ? `${result.conflicts.length} conflicting copies` : "no conflicting copies");
process.exit(result.conflicts.length || result.unresolved.length ? 1 : 0);
