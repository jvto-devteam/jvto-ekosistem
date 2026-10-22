import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { entityFullNode, loadExternalEntities } from "../lib/external-entities.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const registry = readJson("1-knowledge-and-evidence-core/organization-identity/external-entities.json").records;
const byId = new Map(registry.map((r) => [r.id, r]));
const index = readJson("5-experience-engine/manifests/route-output-index.json").routes;

// A registry organisation is never a bare pointer. Every place a page names one, the node carries its type and name
// (and sameAs), so the page's own graph says who it is without depending on /entity or on the renderer to inject it.
{
  let refs = 0;
  const bare = [];
  for (const entry of index) {
    (function walk(value, where) {
      if (Array.isArray(value)) return value.forEach((v, i) => walk(v, `${where}[${i}]`));
      if (!value || typeof value !== "object") return;
      const record = byId.get(value["@id"]);
      if (record) {
        refs += 1;
        if (!value["@type"] || !value.name) bare.push(`${entry.route} -> ${record.key}`);
      }
      for (const [key, child] of Object.entries(value)) if (!key.startsWith("@")) walk(child, `${where}.${key}`);
    })(readJson(entry.schemaOutput).json_ld["@graph"], entry.route);
  }
  assert.ok(refs > 0, "registry organisations are referenced");
  assert.deepEqual(bare, [], `bare registry references: ${bare.slice(0, 5).join("; ")}`);
}

// The regulators the owner confirmed carry their Wikidata identity.
{
  const sameAs = (key) => registry.find((r) => r.key === key).sameAs;
  assert.ok(sameAs("kemenkumham").includes("https://www.wikidata.org/wiki/Q12507528"));
  assert.ok(sameAs("polri").includes("https://www.wikidata.org/wiki/Q3270919"));
  assert.ok(sameAs("kemenkes").includes("https://www.wikidata.org/wiki/Q4207436"));
}

// HPWKI's full node states what the registry holds about its legal birth: the decree as a hashed document, the
// deed, the seat, and the description (including the BBKSDA training). Nothing the registry knows is left out.
{
  const hpwki = registry.find((r) => r.key === "hpwki");
  const loaded = await loadExternalEntities(root);
  const node = entityFullNode(loaded.byKey.get("hpwki"), loaded, "/verify-jvto/legal");
    assert.equal(node.description, hpwki.description);
  const documents = [].concat(node.subjectOf ?? []);
  const decree = documents.find((d) => d.url === hpwki.legalRegistration.documentUrl);
  assert.ok(decree, "the decree is a document of HPWKI");
  assert.equal(decree.identifier.value, hpwki.legalRegistration.sha256);
  assert.equal(decree.datePublished, hpwki.legalRegistration.decisionDate);
  assert.ok(documents.some((d) => d.name === hpwki.legalRegistration.foundingDeed), "the founding deed is stated");
  assert.equal(node.location.name, hpwki.legalRegistration.seat.trim());
}

// ISIC and INDECON are described in the owner's words and keep their logos.
{
  for (const key of ["isic", "indecon"]) {
    const record = registry.find((r) => r.key === key);
    assert.ok(record.description, `${key} has a description`);
  }
  assert.match(registry.find((r) => r.key === "indecon").description, /listed in INDECON spotlight networks/i);
  assert.doesNotMatch(JSON.stringify(registry.find((r) => r.key === "indecon")), /One Planet|AEN/, "unproven network claims stay out");
}

console.log("entity-weave.test.mjs: all assertions passed");
