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
// T32 (audit pack 2026-12-08): the compact strip and the navbar wording keep the term and carry no registration number.
const stripProblems = (o) => {
  const out = [];
  if (!/Tourist Police-Led/.test(o.siteTrustStrip?.text ?? "")) out.push("siteTrustStrip.text lacks Tourist Police-Led");
  if (/\d{6,}/.test(o.siteTrustStrip?.text ?? "")) out.push("siteTrustStrip.text carries a registration number");
  if (!/Tourist Police-Led/.test(o.siteTrustTiles.find((t) => t.id === "police")?.compact ?? "")) out.push("police tile compact lacks Tourist Police-Led");
  for (const t of o.siteTrustTiles) if (/\d{6,}/.test(t.compact ?? "")) out.push(`${t.id} compact carries a number`);
  return out;
};
assert.deepEqual(stripProblems(org), [], "trust strip");
assert.equal(stripProblems({ ...org, siteTrustStrip: { text: "Licensed Operator No. 1102230032918" } }).length, 2, "injected defect: strip without the term and with the NIB is caught");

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
