import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

// A trip that does not climb Ijen must not carry Ijen or physician claims in the
// text a guest reads as "what this trip includes / who is responsible".
// Found 2026-11-09 on /tours/from-surabaya/bromo-2d1n: guide inclusion listed Ijen
// and the responsible team named a physician.
const DIR = "2-product-and-commercial-core/tour-products";
const files = (await readdir(DIR)).filter((f) => f.endsWith(".product-contract.json"));
let nonIjen = 0;
for (const file of files) {
  const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  const climbsIjen = (pkg.route ?? []).some((stop) => /ijen/i.test(stop));
  if (climbsIjen) continue;
  nonIjen += 1;
  const scoped = JSON.stringify({ inclusions: pkg.inclusions, journey: pkg.journeyResponsibility, safety: pkg.marketing?.safetyPositioning });
  assert.doesNotMatch(scoped, /ijen/i, `${file}: non-Ijen route mentions Ijen`);
  assert.doesNotMatch(scoped, /physician|medical check/i, `${file}: non-Ijen route mentions physician/medical check`);
}
assert.ok(nonIjen >= 4, `expected >=4 non-Ijen products, got ${nonIjen}`);

console.log("non-ijen-route-scope.test.mjs: all assertions passed");
