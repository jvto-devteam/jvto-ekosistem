// Records i18n.<locale>._sourceHash for every destination overlay (scripts/lib/i18n-source-hash.mjs).
// Run only after the translation was checked against the current English text: stamping a stale
// translation hides it. Rewrites only the `_sourceHash` line of each file.
//   node scripts/stamp-i18n-hash.mjs [--check]
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expectedSourceHash, staleFields } from "./lib/i18n-source-hash.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DK = path.join(root, "1-knowledge-and-evidence-core/destination-knowledge");
let changed = 0;
for (const f of readdirSync(DK).filter((n) => n.endsWith(".content.json")).sort()) {
  const file = path.join(DK, f);
  const text = readFileSync(file, "utf8");
  const dest = JSON.parse(text);
  for (const [locale, overlay] of Object.entries(dest.i18n ?? {})) {
    const stale = staleFields(dest, overlay);
    if (!stale.length) continue;
    console.log(`${f} ${locale}: ${stale.length} field(s) ${process.argv.includes("--check") ? "stale" : "stamped"}`);
    if (process.argv.includes("--check")) { changed++; continue; }
    const line = `      "_sourceHash": ${JSON.stringify(expectedSourceHash(dest, overlay))},`;
    const lines = text.split("\n");
    const at = lines.findIndex((l, i) => l === `    "${locale}": {` && lines.slice(0, i).some((x) => x === `  "i18n": {`));
    if (at < 0) throw new Error(`${f}: cannot find i18n.${locale}`);
    if (lines[at + 1].startsWith(`      "_sourceHash":`)) lines[at + 1] = line;
    else lines.splice(at + 1, 0, line);
    writeFileSync(file, lines.join("\n"));
    changed++;
  }
}
console.log(`${changed} overlay(s) ${process.argv.includes("--check") ? "stale" : "stamped"}`);
process.exit(process.argv.includes("--check") && changed ? 1 : 0);
