import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Owner rule 2026-11-09: the exact term "Tourist Police-Led" and the Tourist Police context are never
// reworded. An EEAT rewrite replaced the homepage title/hero and cut the police context on the
// difference page; it reached production before being restored. These floors stop that repeat.
const read = async (p) => JSON.parse(await readFile(p, "utf8"));
const count = (v) => (JSON.stringify(v).match(/tourist police|police-led|polpar/gi) ?? []).length;

const home = await read("1-knowledge-and-evidence-core/home/index.source.json");
for (const [field, value] of [["meta.title", home.meta.title], ["meta.browserTitle", home.meta.browserTitle], ["seo.title", home.seo?.title]]) {
  assert.match(String(value), /Tourist Police-Led/, `home ${field} must keep "Tourist Police-Led"`);
}

const org = await read("1-knowledge-and-evidence-core/organization-identity/organization.json");
assert.equal(org.siteTrustTiles.find((t) => t.id === "police")?.label, "Tourist Police-Led", "footer police tile label");

const FLOORS = {
  "1-knowledge-and-evidence-core/home/index.source.json": count(home),
  "1-knowledge-and-evidence-core/why-jvto/index.source.json": 9,
  "1-knowledge-and-evidence-core/why-jvto/the-jvto-difference.source.json": 18,
};
assert.ok(FLOORS["1-knowledge-and-evidence-core/home/index.source.json"] >= 4, "home keeps its Tourist Police context");
for (const [file, floor] of Object.entries(FLOORS)) {
  assert.ok(count(await read(file)) >= floor, `${file}: Tourist Police context below ${floor}`);
}

console.log("tourist-police-term-locked.test.mjs: all assertions passed");
