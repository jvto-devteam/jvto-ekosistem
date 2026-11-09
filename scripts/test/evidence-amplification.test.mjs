import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = async (name) => JSON.parse(await readFile(`5-experience-engine/evidence-amplification/${name}`, "utf8"));
const evidence = (await read("evidence-registry.output.json")).records;
const claims = (await read("claim-registry.output.json")).records;
const baseline = await read("baseline-inventory.output.json");
const external = await read("external-profile-copy.output.json");
const search = (await read("search-index.output.json")).records;

const evidenceIds = new Set(evidence.map((record) => record.evidenceId));
assert.equal(new Set(evidence.map((record) => record.evidenceId)).size, evidence.length, "evidence IDs must be unique");
assert.ok(evidence.every((record) => /^[a-f0-9]{64}$/i.test(record.contentHash)), "every evidence record needs a scoped content hash");
assert.ok(evidence.some((record) => record.publicDisposition === "internal_only_privacy"), "private evidence must remain recorded, not published or removed");

for (const claim of claims) {
  assert.ok(claim.evidenceIds.length > 0, `${claim.claimId}: claim must have evidence`);
  assert.deepEqual(claim.evidenceIds.filter((id) => !evidenceIds.has(id)), [], `${claim.claimId}: all evidence references must resolve`);
  if (claim.riskLevel === "critical") assert.ok(claim.prohibitedWording.length > 0, `${claim.claimId}: critical wording boundary is required`);
}

assert.equal(baseline.productCount, 17);
assert.equal(baseline.sourcePageCount, 51, "baseline must report the measured source count, not the stale blueprint count");
assert.equal(baseline.sop.status, "owner_confirmed_physician_validated");
assert.equal(external.criticalFacts.legalEntity, "PT Java Volcano Rendezvous");
assert.ok(external.prohibited.includes("incorporated in 2016"));
assert.equal(search.filter((record) => record.type === "tour").length, 17);
assert.ok(search.some((record) => record.type === "policy"));
assert.ok(search.some((record) => record.type === "trust"));
// Every record must be findable by words, not by its URL: a bare-route title or empty summary
// is what made "Ijen screening" return nothing (2026-11-09).
for (const record of search) {
  assert.ok(!record.title.startsWith("/"), `${record.id}: title is a bare route`);
  assert.ok(record.summary.trim().length > 0, `${record.id}: summary is empty`);
}

// Document cards read issuer, number and issue date from the registry. They come from
// credentials.json (joined by file hash) and must match it exactly, never a placeholder.
{
  const nib = evidence.find((record) => record.evidenceId === "nib-1102230032918");
  assert.equal(nib.documentNumber, "1102230032918");
  assert.equal(nib.issuedAt, "2023-02-11");
  assert.equal(nib.issuer, "Kementerian Investasi / BKPM Indonesia");
  const labels = (await read("evidence-registry.output.json")).labels;
  for (const key of ["issuer", "number", "issued", "hash", "openDocument", "verifyIndependently", "historical", "reviewed"]) {
    assert.ok(typeof labels?.[key] === "string" && labels[key].trim(), `card label ${key} must come from governance.json`);
  }
  assert.equal(nib.documentUrl, "/legal/NIB-1102230032918.pdf");
  assert.ok(nib.verifyUrl.startsWith("https://ahu.go.id/"), "NIB verify link must be the AHU registry");
  for (const record of evidence) {
    for (const key of ["issuer", "documentNumber", "documentUrl", "verifyUrl"]) assert.ok(key in record, `${record.evidenceId}: ${key} missing`);
    if (record.documentUrl) assert.ok(["https://", "http://", "/"].some((p) => record.documentUrl.startsWith(p)), `${record.evidenceId}: documentUrl is not a link`);
  }
}

console.log(`evidence-amplification tests passed (${evidence.length} evidence records, ${claims.length} claims, ${search.length} search records)`);
