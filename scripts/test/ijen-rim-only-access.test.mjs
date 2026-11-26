// Guards the Ijen access rule: BBKSDA SE.2047/K.2/BIDTEK.1/KSA/8/2023 bars visitors from the
// crater floor and the sulphur-control area, and opens the trail 02:00-12:00 WIB. Owner
// 2026-11-25: JVTO guests stay at the rim. No source or product contract may say a guest
// descends to the crater floor or the lake, or put the blue-fire window before the gate opens.
// Phenomenon sentences (gas and blue fire at the crater floor), miners, Rijik park staff and
// the walk back to Paltuding are not guest descents and stay allowed.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const FORBIDDEN = [
  /crater[- ]floor descent/i,
  /descent (?:to|toward|towards) (?:the )?(?:crater floor|sul(?:ph|f)ur lake|lake shore|blue fire)/i,
  /crater descents?\b/i,
  /(?<!not )descend (?:in)?to the crater(?! area to remove)/i,
  /between midnight and 0?3[:.]00/i,
  /visible midnight/i,
];

function violations(text) {
  return FORBIDDEN.filter((re) => re.test(text)).map(String);
}

{
  // Red cases from the text this test replaced, green cases that must stay allowed.
  assert.ok(violations("Mandatory during descent to crater floor due to H₂S/SO₂ gas.").length);
  assert.ok(violations("the descent to the sulfur lake adds wind-chill exposure").length);
  assert.ok(violations("appear most vivid between midnight and 03:00 AM").length);
  assert.deepEqual(violations("Ignited sulfuric gases vent from the crater floor."), []);
  assert.deepEqual(violations("Park staff and volunteers descend into the crater area to remove trash"), []);
  assert.deepEqual(violations("Descent to Paltuding Base Camp"), []);
  assert.deepEqual(violations("Visitors may not descend to the crater floor or the sulphur-control area"), []);
  assert.ok(violations("decide whether to descend into the crater or turn back").length);
}

const files = [];
const walk = (d, keep) => {
  for (const n of readdirSync(d)) {
    const p = path.join(d, n);
    if (statSync(p).isDirectory()) walk(p, keep);
    else if (keep(n)) files.push(p);
  }
};
walk(path.join(root, "1-knowledge-and-evidence-core"), (n) => n.endsWith(".json") && n !== "reviews.json");
walk(path.join(root, "2-product-and-commercial-core/tour-products"), (n) => n.endsWith(".product-contract.json"));
files.push(path.join(root, "public/llms.txt"));

const bad = [];
for (const f of files) {
  const found = violations(readFileSync(f, "utf8"));
  if (found.length) bad.push(`${path.relative(root, f)}: ${found.join(", ")}`);
}
assert.deepEqual(bad, [], `Ijen guest-descent or pre-gate blue-fire wording:\n${bad.join("\n")}`);

// One set of Ijen hike figures (owner 2026-11-25): Paltuding 1,800 m to the rim 2,386 m is
// about 590 m of gain, 3 km one way, about 1.5-2 hours up, effort "moderate to strenuous"
// (pdpModule.fitness feeds every tour contract). Checked only in Ijen-only text, because
// Tumpak Sewu legitimately uses "90 minutes" and "Moderate to Hard".
const IJEN_ONLY = [
  "1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json",
  "1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json",
  "1-knowledge-and-evidence-core/travel-guide/rijik-monthly-closure.source.json",
  "2-product-and-commercial-core/tour-products/tours__from-surabaya__ijen-2d1n.product-contract.json",
];
const IJEN_FIGURES = [/7[05]0 ?m (?:of )?elevation gain/i, /~?530 ?m elevation gain/i, /Moderate to Hard/i, /Moderate[–-]High/i, /3 km in 90 minutes/i, /about 90 minutes\*\* on foot/i, /approximately 90 minutes/i];
{
  assert.ok(IJEN_FIGURES.some((re) => re.test("Total: 3 km ascent, 750 m elevation gain.")));
  assert.ok(!IJEN_FIGURES.some((re) => re.test("Total: 3 km ascent, about 590 m elevation gain.")));
}
const figureBad = [];
for (const rel of IJEN_ONLY) {
  const text = readFileSync(path.join(root, rel), "utf8");
  const hit = IJEN_FIGURES.filter((re) => re.test(text)).map(String);
  if (hit.length) figureBad.push(`${rel}: ${hit.join(", ")}`);
}
assert.deepEqual(figureBad, [], `Ijen hike figures out of line with the canonical set:\n${figureBad.join("\n")}`);

console.log(`ijen-rim-only-access.test.mjs: all assertions passed (${files.length} files)`);
