import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  routeDestinations, mentionedDestinations, climbsIjen, tripSpecificText, superlativeHits,
} from "../lib/pdp-text-rules.mjs";

// Replaces non-ijen-route-scope.test.mjs (2026-11-09). A guest reads the inclusions, the
// responsible team, the safety line, the highlights and the audience fit as facts about
// THIS trip, so every destination they name must be on the contract `route`.
// Found 2026-11-09: the guide inclusion of 7 contracts was a copy listing Bromo, Ijen and
// Madakaripura (Ijen 2D1N named Bromo; the Papuma routes named Madakaripura), and the
// Papuma routes visited Tumpak Sewu without it being on the route.
const DIR = "2-product-and-commercial-core/tour-products";

// Fixtures: the rule itself, on real contract wording.
{
  const pkg = {
    route: ["Ijen Crater"],
    inclusions: ["Tour Guides: English-speaking guides. For 4+ guests, a separate local guide will be provided at each main destination (Bromo, Ijen, Madakaripura)."],
    marketing: {},
  };
  const out = Object.values(tripSpecificText(pkg)).flatMap(mentionedDestinations).filter((n) => !routeDestinations(pkg).has(n));
  assert.deepEqual(out, ["Mount Bromo", "Madakaripura Waterfall"], "copied guide list on an Ijen-only route must be caught");
}
{
  const pkg = { route: ["Mount Bromo"], inclusions: [], marketing: { safetyPositioning: "JVTO coordinates the required Ijen health screening before the climb." } };
  assert.equal(climbsIjen(pkg), false);
  assert.match(tripSpecificText(pkg).safetyPositioning, /ijen/i, "fixture: Ijen safety line on a Bromo route is visible to the check");
}
{
  const hits = superlativeHits({ marketing: { highlightsBullets: ["Visit Java's highest waterfall at Madakaripura"] }, audienceFit: [{ preparationNeeded: ["Share relevant health information with the medical professional."] }] });
  assert.deepEqual(hits.map((h) => h.word), ["highest"], "superlative caught; 'medical professional' is a role, not praise");
}

const files = (await readdir(DIR)).filter((f) => f.endsWith(".product-contract.json"));
assert.ok(files.length >= 17, `expected >=17 contracts, got ${files.length}`);
let nonIjen = 0;
const failures = [];
for (const file of files) {
  const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  const route = routeDestinations(pkg);
  assert.ok(route.size > 0, `${file}: route names no known destination`);
  for (const [field, text] of Object.entries(tripSpecificText(pkg))) {
    for (const name of mentionedDestinations(text)) if (!route.has(name)) failures.push(`${file}: ${field} names ${name}, not on route`);
  }
  if (!climbsIjen(pkg)) {
    nonIjen += 1;
    const scoped = Object.values(tripSpecificText(pkg)).join("\n");
    if (/physician|medical check|gas mask|health screening/i.test(scoped)) failures.push(`${file}: non-Ijen route mentions screening/physician/gas mask`);
    if ((pkg.inclusions ?? []).some((s) => /gas mask|^Health Screening/i.test(s))) failures.push(`${file}: non-Ijen route includes Ijen-only items`);
  }
  for (const h of superlativeHits(pkg)) failures.push(`${file}: superlative "${h.word}" at ${h.at}`);
}
assert.deepEqual(failures, [], `route-scope failures:\n${failures.join("\n")}`);
assert.ok(nonIjen >= 4, `expected >=4 non-Ijen products, got ${nonIjen}`);

console.log("route-scope.test.mjs: all assertions passed");
