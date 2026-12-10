// Six-pillar blueprint 6.1 (2026-12-10): each versioned policy page's #webpage node states `version` and
// `dateModified`, and both match what the page prints ("Version: <date> (v<version>)" or "Version <n> of this ...").
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const POLICIES = ["booking-payment-cancellation", "inclusions-exclusions", "privacy", "image-license"];
const read = async (p) => JSON.parse(await readFile(p, "utf8"));

for (const slug of POLICIES) {
  const source = await read(`1-knowledge-and-evidence-core/policies/${slug}.source.json`);
  const out = await read(`5-experience-engine/json-ld/pages/policy__${slug}.schema-output.json`);
  const graph = out.json_ld["@graph"] ?? [out.json_ld];
  const page = graph.find((n) => String(n["@id"]).endsWith(`/policy/${slug}#webpage`));
  assert.ok(page, `${slug}: no #webpage node`);
  assert.equal(page.version, source.meta.version, `${slug}: version differs from meta.version`);
  assert.equal(page.dateModified, source.meta.lastReviewed, `${slug}: dateModified differs from meta.lastReviewed`);
  const text = JSON.stringify(source);
  const printed = text.match(/Version:\*\* ([0-9-]+) \(v([0-9.]+)\)/) ?? text.match(/Version (\d+) of this/);
  assert.ok(printed, `${slug}: no printed version stamp`);
  assert.equal(printed[2] ?? printed[1], source.meta.version, `${slug}: meta.version is not the printed version`);
}

// Defect injection: a page with no meta.version must not get one.
{
  const out = await read("5-experience-engine/json-ld/pages/policy.schema-output.json");
  const graph = out.json_ld["@graph"] ?? [out.json_ld];
  const hub = graph.find((n) => String(n["@id"]).endsWith("/policy#webpage"));
  assert.ok(hub && hub.version === undefined && hub.dateModified === undefined, "the unversioned /policy hub must carry no version");
}

console.log("policy-version-schema.test.mjs: all assertions passed");
