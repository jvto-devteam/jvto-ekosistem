// Master plan Wave 2 (G7): an Indonesian overlay cannot ship once its English source changed.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { staleFields } from "../lib/i18n-source-hash.mjs";

const DK = path.join(fileURLToPath(new URL("../..", import.meta.url)), "1-knowledge-and-evidence-core/destination-knowledge");
let overlays = 0;
for (const f of readdirSync(DK).filter((n) => n.endsWith(".content.json")).sort()) {
  const dest = JSON.parse(readFileSync(path.join(DK, f), "utf8"));
  for (const [locale, overlay] of Object.entries(dest.i18n ?? {})) {
    overlays++;
    assert.deepEqual(staleFields(dest, overlay), [], `${f} i18n.${locale}: English changed since the translation; re-translate, then node scripts/stamp-i18n-hash.mjs`);
  }
}
assert.ok(overlays >= 3, "the three Indonesian pillars are checked");

// Fails on a defect: an English edit after stamping is caught, per block.
{
  const dest = JSON.parse(readFileSync(path.join(DK, "ijen-crater.content.json"), "utf8"));
  const overlay = dest.i18n.id;
  const edited = { ...dest, answerFirst: `${dest.answerFirst} Changed.`, answerBlocks: dest.answerBlocks.map((b, i) => (i === 0 ? { ...b, answer: `${b.answer} Changed.` } : b)) };
  assert.deepEqual(staleFields(edited, overlay), ["answerFirst", `answerBlocks#${dest.answerBlocks[0].id}`]);
  const { _sourceHash, ...unstamped } = overlay;
  assert.ok(staleFields(dest, unstamped).length > 0, "an overlay without hashes is stale");
}

console.log("i18n-source-hash.test.mjs: all assertions passed");
