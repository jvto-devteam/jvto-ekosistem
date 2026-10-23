import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkGraphVocab, checkNodeVocab, propertiesOf, vocabVersion } from "../lib/schema-vocab.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

// The lookup is a pinned schema.org release, and it knows the cases the owner confirmed on 2026-10-22.
{
  assert.match(vocabVersion, /^\d+(\.\d+)*$/, "vocabulary version is pinned");
  const keys = (node) => checkNodeVocab(node).map((v) => `${v.type}.${v.property ?? ""}`);
  assert.deepEqual(keys({ "@type": "Person", review: [] }), ["Person.review"]);
  assert.deepEqual(keys({ "@type": "TouristTrip", isRelatedTo: {} }), ["TouristTrip.isRelatedTo"]);
  assert.deepEqual(keys({ "@type": "Organization", recognizedBy: {} }), ["Organization.recognizedBy"]);
  assert.deepEqual(keys({ "@type": "DigitalDocument", sha256: "x" }), ["DigitalDocument.sha256"]);
  assert.deepEqual(keys({ "@type": "Award" }), ["Award."], "Award is not a schema.org type");
  assert.deepEqual(keys({ "@type": ["Organization", "TravelAgency", "LocalBusiness"], contactPoint: {}, hasCredential: [], memberOf: [] }), []);
  assert.deepEqual(keys({ "@type": "MediaObject", sha256: "x" }), [], "sha256 is valid on MediaObject");
  assert.deepEqual(keys({ "@type": "OrganizationRole", memberOf: {}, roleName: "x" }), [], "a Role carries the property it qualifies");
  // Enumeration-valued properties: free text is not a MedicalSpecialty (validator.schema.org flagged "General Practice").
  assert.deepEqual(keys({ "@type": "Physician", medicalSpecialty: "General Practice" }), ["Physician.medicalSpecialty"]);
  assert.deepEqual(keys({ "@type": "Physician", medicalSpecialty: "https://schema.org/PrimaryCare" }), []);
  // Properties whose range is a CreativeWork or a URL: bare descriptive text is not convertible (validator.schema.org).
  assert.deepEqual(keys({ "@type": "WebApplication", usageInfo: "Operational safety screening only." }), ["WebApplication.usageInfo"]);
  assert.deepEqual(keys({ "@type": "WebApplication", usageInfo: { "@type": "CreativeWork", text: "Operational safety screening only." } }), []);
  assert.ok(propertiesOf("Permit").has("validFrom"), "Permit carries validFrom");
  assert.ok(propertiesOf("WebPage").has("lastReviewed") && propertiesOf("WebPage").has("reviewedBy"));
  assert.ok(checkGraphVocab([{ "@type": "WebPage", inLanguage: "en", about: { "@type": "Person", review: {} } }]).length === 1, "nested typed nodes are checked");
}

// Ratchet: the ekosistem artifacts may carry no more violations than the baseline, and when one is fixed the baseline
// must be lowered in the same change, so the number only ever goes down. Goal: an empty baseline.
{
  const baseline = readJson("scripts/test/schema-vocab-baseline.json").eko;
  const index = readJson("5-experience-engine/manifests/route-output-index.json").routes;
  const actual = {};
  for (const entry of index) {
    for (const v of checkGraphVocab(readJson(entry.schemaOutput).json_ld["@graph"], entry.route)) {
      const key = `${v.type}.${v.property ?? ""}`;
      actual[key] = (actual[key] ?? 0) + 1;
    }
  }
  for (const [key, count] of Object.entries(actual)) {
    assert.ok(count <= (baseline[key] ?? 0), `${key}: ${count} violations, baseline ${baseline[key] ?? 0} (a new use of a property schema.org does not define)`);
  }
  for (const [key, count] of Object.entries(baseline)) {
    assert.ok((actual[key] ?? 0) >= count, `${key}: baseline ${count} but only ${actual[key] ?? 0} left; lower scripts/test/schema-vocab-baseline.json`);
  }
}

console.log("schema-vocab.test.mjs: all assertions passed");
