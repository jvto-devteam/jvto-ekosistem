import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const ssot = read("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-ssot.json");
const inventory = read("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json").assets_inventory;

// A /verify-jvto subpage shows the files of its category group (verify-jvto-ssot.json category_groups, the grouping the
// web page itself uses). Whatever it shows, its graph states, with the file's SHA-256. Previews of a stated document are
// the only exception.
const PAGES = {
  "verify-jvto__legal": "legal",
  "verify-jvto__police-safety": "policeSafety",
  "verify-jvto__press-recognition": "pressRecognition",
  "verify-jvto__history-artifacts": "historyArtifacts",
};
for (const [file, group] of Object.entries(PAGES)) {
  const text = JSON.stringify(read(`5-experience-engine/json-ld/pages/${file}.schema-output.json`).json_ld).toLowerCase();
  const categories = new Set(ssot.category_groups[group]);
  const missing = inventory
    .filter((a) => categories.has(a.category) && a.is_show !== false && !/-(webp|preview|preview-webp)$/.test(a.slug))
    .filter((a) => !text.includes(String(a.sha256).toLowerCase()))
    .map((a) => a.slug);
  assert.deepEqual(missing, [], `${file}: files shown by the page and absent from its graph`);
}

console.log("verify-pages-evidence.test.mjs: all assertions passed");
