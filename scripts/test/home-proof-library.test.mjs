import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const graph = read("5-experience-engine/json-ld/pages/home.schema-output.json").json_ld["@graph"];
const text = JSON.stringify(graph).toLowerCase();
const org = graph.find((n) => [].concat(n["@type"]).includes("TravelAgency"));
const inventory = read("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json").assets_inventory;

// The homepage is the entity hub: every file of the proof inventory is stated in its graph with its SHA-256.
// Derivative previews of a document (-webp, -preview) are the only ones left out; their original is stated.
{
  const derivative = (slug) => /-(webp|preview|preview-webp)$/.test(slug);
  const missing = inventory.filter((a) => !derivative(a.slug) && !text.includes(String(a.sha256).toLowerCase())).map((a) => a.slug);
  assert.deepEqual(missing, [], "inventory files absent from the homepage graph");
}

// A file is stated once on the page: no @id appears as two full nodes.
{
  const seen = new Map();
  (function walk(v) {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    if (typeof v["@id"] === "string" && Object.keys(v).length > 2) seen.set(v["@id"], (seen.get(v["@id"]) ?? 0) + 1);
    Object.values(v).forEach(walk);
  })(graph);
  const twice = [...seen].filter(([id, n]) => id.includes("#image-") || id.includes("#document-")).filter(([, n]) => n > 1);
  assert.deepEqual(twice, [], "asset stated twice");
}

// Memberships and the company-level escort order are on the Organization.
{
  const names = [].concat(org.memberOf).map((m) => m.name);
  assert.ok(names.some((n) => /ISIC/.test(n)), "ISIC membership");
  assert.ok(names.some((n) => /INDECON/.test(n)), "INDECON membership");
  assert.ok(org.hasCredential.some((c) => /Sprin\/70\/II/.test(c.name)), "SPRIN WAL-TRAVEL credential");
  assert.ok(org.hasCredential.every((c) => c.isBasedOn || c.url), "every credential points at its document");
}

console.log("home-proof-library.test.mjs: all assertions passed");
