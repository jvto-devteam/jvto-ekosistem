import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const organization = readJson("1-knowledge-and-evidence-core/organization-identity/organization.json");
const credentials = readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json").credentials;
const byKey = new Map(credentials.map((c) => [c.key, c]));

// credentials.json is the one home of a credential's number, issue date, issuer, document URL and hash. organization.json
// names which credentials the organisation holds (by key) and the label it shows; it carries no second copy of the facts.
{
  assert.ok(organization.hasCredential.length >= 7, "the organisation lists its credentials, NPWP included");
  for (const entry of organization.hasCredential) {
    assert.ok(byKey.has(entry.credentialKey), `${entry.name}: credentialKey names a record in credentials.json`);
    for (const copied of ["sha256", "documentUrl", "identifierValue", "dateIssued", "recognizedBy"]) {
      assert.equal(entry[copied], undefined, `${entry.credentialKey}: ${copied} lives in credentials.json only`);
    }
  }
  for (const identifier of organization.identifiers.filter((i) => i.credentialKey)) {
    assert.equal(identifier.value, undefined, `${identifier.type}: the value is read from credentials.json`);
    assert.ok(byKey.has(identifier.credentialKey));
  }
}

// What the page graph states is what credentials.json holds.
{
  const graph = readJson("5-experience-engine/json-ld/pages/home.schema-output.json").json_ld["@graph"];
  const org = graph.find((n) => n["@id"].endsWith("/#organization"));
  for (const entry of organization.hasCredential) {
    const record = byKey.get(entry.credentialKey);
    const node = org.hasCredential.find((c) => c.isBasedOn?.url === record.documentUrl);
    assert.ok(node, `${entry.credentialKey}: present on the home Organization`);
    assert.equal(node.isBasedOn.identifier.value, record.sha256, `${entry.credentialKey}: hash from credentials.json`);
    assert.equal(node.identifier?.value, record.value, `${entry.credentialKey}: number from credentials.json`);
  }
  const npwp = byKey.get("npwp");
  assert.equal(org.taxID, npwp.value, "taxID is the NPWP, published deliberately (owner decision 2026-10-22)");
  assert.ok(org.identifier.some((i) => i.propertyID === "NPWP" && i.value === npwp.value), "NPWP is an Organization identifier");
}

console.log("credentials-single-home.test.mjs: all assertions passed");
