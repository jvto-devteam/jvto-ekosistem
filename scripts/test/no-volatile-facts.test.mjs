import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// The guard for facts that change or have one home. It scans every file whose text a visitor can read (page sources,
// product contracts, destination knowledge) and fails on:
//   1. a volcano alert level stated as current or dated ("Level II Waspada ... currently / in effect from / as of 2026-..");
//      the level has one home, the live feed /ops/volcanic-status.json, and a page may only point at it;
//   2. a "<lat>° S, <lng>° E" pair that is not the coordinate of a destination source (destination-knowledge/*.content.json).
// Level-keyed advisory templates (4-operations-core/volcanic-status) and cited historical sources are not visitor text.
const ROOTS = ["1-knowledge-and-evidence-core", "2-product-and-commercial-core/tour-products"];
const SKIP = [/health-and-safety-rules/, /[/]archive[/]/];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (full.endsWith(".json") && !SKIP.some((re) => re.test(full.split(path.sep).join("/")))) out.push(full);
  }
  return out;
}

const strings = (value, out = []) => {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
};

const LEVEL = /(Level (I{1,3}|IV)\b|Waspada|Siaga|Awas)/;
const VOLATILE = /(currently|current level|current status|in effect|as of|since|[0-9]{4}-[0-9]{2}-[0-9]{2})/i;

const destinationGeo = readdirSync("1-knowledge-and-evidence-core/destination-knowledge")
  .filter((f) => f.endsWith(".content.json"))
  .map((f) => JSON.parse(readFileSync(`1-knowledge-and-evidence-core/destination-knowledge/${f}`, "utf8")).schema_json?.geo)
  .filter(Boolean);
const near = (lat, lng) => destinationGeo.some((g) => Math.abs(Math.abs(g.latitude) - lat) < 0.001 && Math.abs(g.longitude - lng) < 0.001);

const levelHits = [];
const geoHits = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    for (const text of strings(JSON.parse(readFileSync(file, "utf8")))) {
      for (const sentence of text.split(/(?<=[.!?])\s+/)) {
        if (LEVEL.test(sentence) && VOLATILE.test(sentence)) levelHits.push(`${file}: ${sentence.slice(0, 110)}`);
      }
      for (const m of text.matchAll(/([0-9]+[.][0-9]+)° S, ([0-9]+[.][0-9]+)° E/g)) {
        if (!near(Number(m[1]), Number(m[2]))) geoHits.push(`${file}: ${m[0]}`);
      }
    }
  }
}
assert.deepEqual(levelHits, [], "a volcano alert level is stated as current or dated in visitor text; point to /ops/volcanic-status.json instead");
assert.deepEqual(geoHits, [], "a coordinate in visitor text is not the coordinate of a destination source");

console.log("no-volatile-facts.test.mjs: all assertions passed");
