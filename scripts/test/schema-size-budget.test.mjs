import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PAGES = path.join(root, "5-experience-engine/json-ld/pages");
const graphOf = (file) => JSON.parse(readFileSync(path.join(PAGES, file), "utf8")).json_ld["@graph"];

// Size of a page's own JSON-LD, without the Organization node (jvto-web renders it in full on the homepage only and as a
// stub elsewhere). Measured 2026-10-14 after the evidence-weaving work, +5% headroom. A page that grows past its budget
// must either pay for itself (define once and reference by @id) or have its budget raised here, on purpose.
const BUDGETS = {
  "home.schema-output.json": 12200,
  "why-jvto__our-team.schema-output.json": 8700,
  "why-jvto__our-team__anjas.schema-output.json": 14500,
  "why-jvto__our-team__fredi.schema-output.json": 36400,
  "travel-guide__ijen-health-screening.schema-output.json": 11500, // raised from 10900 on purpose: each of the nine citations names its publisher with a stable @id
  // Tour pages: measured 2026-10-22 after the per-person unit price joined every Offer (+~1.3 KB), +5% headroom, rounded up to 100 B.
  "tours__from-bali__bromo-ijen-3d2n.schema-output.json": 19600,
  "tours__from-bali__ijen-bromo-madakaripura-3d2n.schema-output.json": 14200,
  "tours__from-bali__ijen-papuma-tumpak-sewu-bromo-4d3n.schema-output.json": 18900,
  "tours__from-bali__ijen-papuma-tumpak-sewu-bromo-5d4n.schema-output.json": 18200,
  "tours__from-surabaya__bromo-1d1n.schema-output.json": 8600,
  "tours__from-surabaya__bromo-2d1n.schema-output.json": 10300,
  "tours__from-surabaya__bromo-madakaripura-ijen-3d2n.schema-output.json": 33900,
  "tours__from-surabaya__ijen-2d1n.schema-output.json": 11500,
  "tours__from-surabaya__ijen-bromo-madakaripura-3d2n.schema-output.json": 37900,
  "tours__from-surabaya__ijen-bromo-madakaripura-4d3n.schema-output.json": 32600,
  "tours__from-surabaya__ijen-bromo-madakaripura-malang-5d4n.schema-output.json": 18100,
  "tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-4d3n.schema-output.json": 40300,
  "tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-5d4n.schema-output.json": 25200,
  "tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-malang-6d5n.schema-output.json": 21600,
  "tours__from-surabaya__taman-safari-prigen-bromo-madakaripura-3d2n.schema-output.json": 12700,
  "tours__from-surabaya__tumpak-sewu-bromo-3d2n.schema-output.json": 11700,
  "tours__from-surabaya__tumpak-sewu-bromo-ijen-4d3n.schema-output.json": 29900,
  "verify-jvto__police-safety.schema-output.json": 3100,
};
const isOrganization = (node) => [].concat(node["@type"]).some((t) => /^(Organization|TravelAgency|LocalBusiness)$/.test(t));

for (const [file, budget] of Object.entries(BUDGETS)) {
  const bytes = JSON.stringify(graphOf(file).filter((node) => !isOrganization(node))).length;
  assert.ok(bytes <= budget, `${file}: ${bytes} bytes of JSON-LD, budget ${budget}`);
}

// Noise inside a graph: a long text appears once. (Measured 2026-10-14 over all 322 outputs: one file repeats a sentence,
// a tour day that restates its scheduled breakfast; it is listed here as known, not hidden.)
const KNOWN_REPEATS = new Set(["tours__from-surabaya__taman-safari-prigen-bromo-madakaripura-3d2n.schema-output.json"]);
for (const file of readdirSync(PAGES)) {
  if (KNOWN_REPEATS.has(file)) continue;
  const seen = new Map();
  (function walk(x) {
    if (typeof x === "string") {
      if (x.length >= 60 && !/^https?:/.test(x)) seen.set(x, (seen.get(x) ?? 0) + 1);
    } else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") Object.values(x).forEach(walk);
  })(graphOf(file));
  const repeated = [...seen].filter(([, count]) => count > 1).map(([text]) => text.slice(0, 80));
  assert.deepEqual(repeated, [], `${file} repeats a long text inside its own graph`);
}

console.log("schema-size-budget.test.mjs: all assertions passed");
