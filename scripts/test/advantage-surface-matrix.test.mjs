// Brief v1.3, goals G1/G2/G4: no advantage stays stored-only.
// 1. Each of the 13 advantages of the brief is present on three machine-readable surfaces:
//    page data (the website outputs jvto-web renders), JSON-LD, llms.txt.
//    The needle of every cell is read from the owning record, never typed here.
// 2. Every operating-facts projection reaches llms.txt, and every `dataRef` grid reaches its page output.
// 3. The public claim registry carries the claim chain, and never the prohibited-wording lists.
// Run after render:evidence-amplification, render:web-content and render:llms.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadOperatingFacts } from "../lib/operating-facts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const text = (rel) => readFileSync(path.join(root, rel), "utf8");
const json = (rel) => JSON.parse(text(rel));
function walk(rel, out = []) {
  for (const name of readdirSync(path.join(root, rel))) {
    const next = `${rel}/${name}`;
    if (statSync(path.join(root, next)).isDirectory()) walk(next, out);
    else if (name.endsWith(".json")) out.push(next);
  }
  return out;
}
// JSON text keeps a string's own characters except the escapes; compare on parsed leaves instead.
function leafText(files) {
  const parts = [];
  (function collect(value) {
    if (typeof value === "string" || typeof value === "number") parts.push(String(value));
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  })(files.map(json));
  return parts.join("\n");
}

const CORE1 = "1-knowledge-and-evidence-core";
const PRODUCTS = "2-product-and-commercial-core/tour-products";
const contractFiles = readdirSync(path.join(root, PRODUCTS)).filter((f) => f.endsWith(".product-contract.json")).map((f) => `${PRODUCTS}/${f}`);
const surfaces = {
  page: leafText(walk("5-experience-engine/public-website")),
  jsonld: leafText(walk("5-experience-engine/json-ld")),
  llms: text("public/llms.txt"),
};

const organization = json(`${CORE1}/organization-identity/organization.json`);
const credentials = json(`${CORE1}/credentials-and-public-evidence/credentials.json`).credentials;
const people = json(`${CORE1}/people-and-crew/people.json`);
const platforms = json(`${CORE1}/credentials-and-public-evidence/review-platforms.json`);
const partners = json(`${CORE1}/credentials-and-public-evidence/partners.json`).partners;
const vehicleRules = json("2-product-and-commercial-core/luggage-and-pax-rules/vehicle-rooming-pax-rules.json");
const planB = json("4-operations-core/closure-and-plan-b/closure-plan-b-rules.json");
const firstContract = json(contractFiles[0]);
const nib = organization.identifiers.find((i) => i.type === "NIB").value;
const hashed = credentials.find((c) => c.sha256 && c.documentUrl);
const google = platforms.profiles.find((p) => p.platform === "Google Maps");
const press = organization.subjectOf.find((s) => s.publisherName);
const escortOrder = json(`${CORE1}/credentials-and-public-evidence/verify-jvto-assets-inventory.json`).assets_inventory.find((a) => a.slug === "sprin-wal-travel-2024-02-12");

// One needle per advantage; a surface may name its own where the same fact is stated in another form.
const ADVANTAGES = [
  { id: "01 private vehicle by group size", needle: vehicleRules.vehicleRules.find((r) => /Hiace/.test(r.vehicle)).vehicle.match(/Toyota Hiace/)[0] },
  // The PDP is rendered by jvto-web straight from the contract (TourDetail responsibility timeline), so its page
  // cell is checked below on every contract, not on a website output.
  { id: "02 one accountable journey", needle: firstContract.journeyResponsibility.stages[0].commitment, page: null },
  { id: "03 founder is a Tourist Police officer", needle: people.leadership[0].name },
  { id: "04 legal entity and identifiers", needle: nib },
  { id: "05 Ijen screening with a named physician", needle: people.medicalPartner.name },
  { id: "06 named crew", needle: people.crew.roster[0].name },
  { id: "07 Plan B and Lifetime Package Credit", needle: "Lifetime Package Credit", llms: planB.restrictionBoundary },
  { id: "08 hashed evidence library", needle: hashed.sha256 },
  { id: "09 roots in 2015", needle: organization.award[0].split(" — ")[0] },
  { id: "10 independent reviews", needle: google.profileUrl ?? google.url ?? "Google Maps", llms: `${google.rating} / 5 from ${google.reviewCount} Google Maps reviews` },
  { id: "11 community and partners", needle: partners[0].name },
  { id: "12 press and recognition", needle: press.publisherName },
  // The escort order for a JVTO group, identified by the hash of the published document.
  { id: "13 police escort order for a group", needle: escortOrder.sha256.toLowerCase() },
];

const empty = [];
for (const advantage of ADVANTAGES) {
  for (const surface of Object.keys(surfaces)) {
    if (advantage[surface] === null) continue;
    const needle = advantage[surface] ?? advantage.needle;
    assert.ok(typeof needle === "string" && needle.length >= 4, `${advantage.id}: needle for ${surface} is not a usable string`);
    if (!surfaces[surface].includes(needle)) empty.push(`${advantage.id} | ${surface} | "${needle.slice(0, 70)}"`);
  }
}
assert.deepEqual(empty, [], `advantage cells with no public statement:\n${empty.join("\n")}`);

{
  // Every projection is printed in llms.txt, and every dataRef grid arrives filled in its page output.
  const facts = loadOperatingFacts(root);
  for (const [name, items] of Object.entries(facts)) {
    assert.ok(items.length > 0, `projection ${name} is empty`);
    for (const item of items) {
      // Every string an item carries is printed, so a wrong value fails as well as a missing label.
      for (const needle of typeof item === "string" ? [item] : Object.values(item)) {
        assert.ok(surfaces.llms.includes(needle), `projection ${name} is not printed in llms.txt ("${needle}")`);
      }
    }
  }
  let refs = 0;
  for (const file of walk(`${CORE1}/travel-guide`).filter((f) => f.endsWith(".source.json"))) {
    const source = json(file);
    const names = [...text(file).matchAll(/"dataRef": "([a-z-]+)"/g)].map((m) => m[1]);
    if (!names.length) continue;
    const output = json(`5-experience-engine/public-website/pages/${source.route.slice(1).split("/").join("__")}.website-output.json`);
    const rendered = JSON.stringify(output);
    for (const name of names) {
      refs += 1;
      assert.ok(facts[name], `${file}: dataRef ${name} names no projection`);
      for (const item of facts[name]) {
        assert.equal(typeof item, "object", `${file}: dataRef ${name} must be a list of cards`);
        for (const value of Object.values(item)) assert.ok(rendered.includes(JSON.stringify(value)), `${file}: dataRef ${name} did not reach the page output ("${value}")`);
      }
    }
  }
  assert.ok(refs >= 4, `expected the guide pages to carry at least 4 dataRef grids, found ${refs}`);
  // Stored numbers that are not public do not ride along: meal rates, per-country guest counts.
  assert.ok(!surfaces.llms.includes("Roads and Drive Times"), "inferred drive-leg estimates stay unpublished until they agree with the pages");
  assert.ok(!surfaces.llms.includes("google.com/maps/dir"), "pickup.mapsUrl is not printed while its origin is not the pickup city");
  assert.ok(!surfaces.llms.includes("gear provided:"), "what JVTO provides is stated by the inclusions policy claims only (no helmet or headlamp from contract rows)");
  for (const leg of json("2-product-and-commercial-core/routes-and-itineraries/route-leg-index.json")) {
    if (leg.duration_text) assert.ok(!surfaces.llms.includes(leg.duration_text), `drive-leg estimate "${leg.duration_text}" is not printed`);
  }
  for (const meal of json("4-operations-core/operational-events/meal-logic.json")) {
    for (const rate of Object.values(meal.backoffice_observed ?? {}).filter((v) => typeof v === "number" && v >= 1000)) {
      assert.ok(!surfaces.llms.includes(String(rate)) && !surfaces.llms.includes(rate.toLocaleString("en-US")), `meal rate ${rate} stays out of llms.txt`);
    }
  }
  const countryLine = surfaces.llms.split(String.fromCharCode(10)).find((line) => line.includes("Guest countries in booking records"));
  assert.equal((countryLine.match(/[0-9]+/g) ?? []).length, 1, "the guest-country line carries one number, the count of countries");
}

{
  // Claim chain: mechanism and guest benefit for the nine narrative pillars, a written boundary where one is mapped.
  const registry = json("5-experience-engine/evidence-amplification/claim-registry.public.output.json").records;
  const governance = json(`${CORE1}/evidence-amplification/governance.json`);
  const byId = new Map(registry.map((r) => [r.claimId, r]));
  const narrative = json(`${CORE1}/narrative-claims/narrative-claims.json`).claims;
  for (let n = 1; n <= 9; n += 1) {
    const record = byId.get(`C${n}`);
    assert.ok(record.mechanism?.length >= 1, `C${n} carries its mechanism`);
    assert.ok(record.benefit, `C${n} carries its guest benefit`);
    assert.ok(record.evidenceIds.length >= 1 && record.applicablePages.length >= 1, `C${n} carries evidence and applicability`);
    // Registry and llms.txt both equal the claim file itself, so neither can trail an edit to it.
    const source = narrative.find((c) => c.id === `C${n}`);
    assert.deepEqual(record.mechanism, source.mechanism, `C${n} registry mechanism is the narrative claim text`);
    for (const line of source.mechanism) assert.ok(surfaces.llms.includes(line), `C${n} mechanism line is printed in llms.txt: "${line}"`);
  }
  for (const [claimId, ref] of Object.entries(governance.claimLimitations)) {
    const sentence = ref.path.reduce((node, key) => node?.[key], json(ref.file));
    assert.equal(byId.get(claimId).limitation, sentence, `${claimId} limitation is the sentence stored at ${ref.file}`);
    // llms.txt lists the narrative claims; an operational claim's boundary is carried by the registry only.
    if (narrative.some((c) => c.id === claimId)) assert.ok(surfaces.llms.includes(`Boundary: ${sentence}`), `${claimId} boundary sentence is printed in llms.txt`);
  }
  for (const record of registry) assert.ok(!("prohibitedWording" in record), `${record.claimId}: prohibited wording stays out of the public registry`);
}

{
  // Each PDP graph states every stage of its own contract.
  for (const file of contractFiles) {
    const contract = json(file);
    const graph = leafText([`5-experience-engine/json-ld/pages/${contract.slug.split("/").join("__")}.schema-output.json`]);
    assert.ok((contract.journeyResponsibility?.stages ?? []).length >= 1, `${contract.slug}: the contract carries the stages its PDP prints`);
    for (const stage of contract.journeyResponsibility?.stages ?? []) {
      assert.ok(graph.includes(stage.commitment), `${contract.slug}: stage "${stage.stage}" is in the PDP JSON-LD`);
    }
  }
}

console.log(`advantage-surface-matrix.test.mjs: ${ADVANTAGES.length} advantages x ${Object.keys(surfaces).length} surfaces`);
console.log("advantage-surface-matrix.test.mjs: all assertions passed");
