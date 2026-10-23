import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// jvto-web keeps no FALLBACK_* copy of these facts (decision web-renders-never-authors, 2026-10-23): whatever
// the web schema builders read must be authored here, or the node loses that field on the live page.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const core = "1-knowledge-and-evidence-core";
const filled = (v) => typeof v === "string" && v.trim().length > 0;

function findKey(node, key) {
  if (!node || typeof node !== "object") return undefined;
  if (key in node) return node[key];
  for (const v of Object.values(node)) {
    const hit = findKey(v, key);
    if (hit !== undefined) return hit;
  }
  return undefined;
}

function requireFields(label, obj, fields) {
  assert.ok(obj && typeof obj === "object", `${label} is missing`);
  for (const f of fields) assert.ok(filled(obj[f]), `${label}.${f} must be authored in jvto-ekosistem`);
}

{
  const facts = findKey(readJson(`${core}/credentials-and-public-evidence/verify-jvto-pages/legal.source.json`), "schemaFacts");
  requireFields("legal.nibDocument", facts.nibDocument, ["name", "permitNumber", "url", "publisherName", "publisherUrl"]);
  requireFields("legal.tdupDocument", facts.tdupDocument, ["name", "permitNumber", "url", "dateCreated", "publisherName", "publisherUrl"]);
  requireFields("legal.hpwkiDocument", facts.hpwkiDocument, ["name", "url", "publisherName", "publisherSameAs"]);
}

{
  const facts = findKey(readJson(`${core}/credentials-and-public-evidence/verify-jvto-pages/police-safety.source.json`), "schemaFacts");
  requireFields("police.sprinPolpar", facts.sprinPolpar, ["name", "url", "publisherName", "publisherUrl"]);
  requireFields("police.sprinWalTravel", facts.sprinWalTravel, ["name", "url", "dateCreated", "publisherName"]);
}

{
  const facts = findKey(readJson(`${core}/credentials-and-public-evidence/verify-jvto-pages/press-recognition.source.json`), "schemaFacts");
  requireFields("press.stefanLoose", facts.stefanLoose, ["name", "isbn", "publisherName", "publisherUrl", "datePublished", "image"]);
  requireFields("press.detik2021", facts.detik2021, ["headline", "datePublished", "url", "publisherName", "publisherUrl", "image"]);
  requireFields("press.radarjember2021", facts.radarjember2021, ["headline", "datePublished", "url", "publisherName", "publisherUrl", "image"]);
  requireFields("press.bookingAward2015", facts.bookingAward2015, [
    "name", "description", "recognizedByName", "recognizedByUrl", "imagePlaque", "imageShippingLabel",
    "additionalPropertyValue", "additionalPropertyDescription",
  ]);
}

{
  const facts = readJson(`${core}/organization-identity/entity-graph-schema-facts.json`);
  requireFields("entityGraph.organizationReference", facts.organizationReference, ["slogan", "description"]);
  assert.ok(facts.organizationReference.award.length > 0, "organizationReference.award");
  requireFields("entityGraph.founder", facts.founder, ["worksForGovDescription", "subjectOfNewsDescription", "subjectOfBookDescription"]);
  requireFields("entityGraph.founder.imageCaptions", facts.founder.imageCaptions, ["portrait", "uniform"]);
  assert.ok(facts.founder.knowsAbout.length > 0, "founder.knowsAbout");
  for (const k of ["sprinPolpar", "sprinWalTravel", "hpwkiGuide"]) requireFields(`founder.hasCredential.${k}`, facts.founder.hasCredential[k], ["name", "credentialCategory"]);
  requireFields("entityGraph.doctor", facts.doctor, ["jobTitle"]);
  requireFields("entityGraph.doctor.clinic", facts.doctor.clinic, ["name", "medicalSpecialty", "description"]);
  for (const k of ["sip", "kki"]) requireFields(`doctor.hasCredential.${k}`, facts.doctor.hasCredential[k], ["name", "credentialCategory", "description"]);
  requireFields("entityGraph.bbksdaRegulation", facts.bbksdaRegulation, ["name", "description", "serviceOutputName", "areaServedName"]);
  const terms = ["NIB", "TDUP", "HPWKI", "KTA", "POLPAR", "BBKSDA", "SE1658", "SE35", "ISIC", "INDECON", "JVTO_TRAVEL_CREDIT", "JVTO_FOC_SCHEME"];
  for (const k of terms) requireFields(`definedTerms.${k}`, facts.definedTerms[k], ["name", "description", "termSetName"]);
}

{
  const slugs = ["ijen-crater", "mount-bromo", "tumpak-sewu-waterfall", "madakaripura-waterfall", "papuma-beach"];
  for (const slug of slugs) {
    const d = readJson(`${core}/destination-knowledge/${slug}.content.json`);
    requireFields(`${slug}`, d, ["hub_region", "meta_title_override", "meta_description_override"]);
    assert.equal(typeof d.altitude, "number", `${slug}.altitude`);
    assert.equal(d.route_bbox?.length, 4, `${slug}.route_bbox`);
    requireFields(`${slug}.tourist_attraction_facts`, d.tourist_attraction_facts, ["name", "description"]);
    assert.ok(d.tourist_attraction_facts.alternate_name?.length > 0, `${slug}.tourist_attraction_facts.alternateName`);
  }
  const ijen = readJson(`${core}/destination-knowledge/ijen-crater.content.json`);
  requireFields("ijen.health_certificate_coordination", ijen.health_certificate_coordination, ["heading", "paragraph", "linkHref", "linkLabel"]);
}

console.log("web-schema-facts-complete.test.mjs: all assertions passed");
