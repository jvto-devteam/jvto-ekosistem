import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { buildTouristTripOfferNodes } from "../lib/build-tourist-trip.mjs";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "2-product-and-commercial-core", "tour-products");
const ALLOWED_DIMENSIONS = new Set(["origin", "pace", "duration", "interest", "group", "experience", "accessibility"]);
const ALLOWED_IDS = new Set([
  "origin-bali",
  "origin-surabaya",
  "short-east-java-window",
  "multi-stop-overland",
  "focused-multiday-route",
  "family-wildlife-route",
  "coast-volcano-route",
  "waterfall-volcano-route",
  "volcano-focused-route",
  "ijen-screening-prepared",
  "private-accountable-operator",
]);

const files = (await readdir(DIR)).filter((name) => name.endsWith(".product-contract.json")).sort();
assert.equal(files.length, 17, "the controlled audience-fit rollout covers all 17 product contracts");

for (const file of files) {
  const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  assert.ok(pkg.audienceFit?.length >= 4, `${file}: audienceFit must contain substantive route-fit entries`);
  assert.ok(pkg.journeyResponsibility?.stages?.length >= 4, `${file}: journey responsibility must cover the operating sequence`);

  const ids = pkg.audienceFit.map((entry) => entry.audienceId);
  assert.equal(new Set(ids).size, ids.length, `${file}: audience IDs must be unique`);
  for (const entry of pkg.audienceFit) {
    assert.ok(ALLOWED_IDS.has(entry.audienceId), `${file}: uncontrolled audience ID ${entry.audienceId}`);
    assert.ok(ALLOWED_DIMENSIONS.has(entry.dimension), `${file}: invalid audience dimension ${entry.dimension}`);
    assert.ok(entry.fitReason?.trim(), `${file}: fitReason is required`);
    assert.ok(entry.tripEvidence?.length, `${file}: tripEvidence is required`);
    assert.ok(entry.evidenceRefs?.length, `${file}: evidenceRefs are required`);
  }

  assert.deepEqual(pkg.marketing.perfectFor, pkg.audienceFit.map((entry) => entry.label), `${file}: legacy perfectFor must be a migration projection`);
  const built = buildTouristTripOfferNodes(pkg, `/${pkg.slug}`);
  assert.deepEqual(built.touristTripNode.touristType, pkg.audienceFit.map((entry) => entry.label), `${file}: JSON-LD and visible source must match`);
}

// The Ijen permit needs a printed passport copy: every Ijen route says so in its preparation
// (the product API reads travelerRequirements from here), and no non-Ijen route does.
for (const file of files) {
  const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  const prep = JSON.stringify(pkg.audienceFit.map((entry) => entry.preparationNeeded));
  assert.equal(/passport copy for the Ijen permit/.test(prep), pkg.health_requirements?.includes_ijen === true, `${file}: passport line iff Ijen`);
}

// The PDP fitness card is picked from tour-detail-copy.json by physicalDifficulty alone
// (TourDetail.tsx). A level whose sentence names Ijen or the physician must never be the
// level of a non-Ijen trip (review finding 2026-11-09).
{
  const copy = JSON.parse(await readFile("1-knowledge-and-evidence-core/tours/tour-detail-copy.json", "utf8"));
  let checked = 0;
  for (const file of files) {
    const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
    if (pkg.health_requirements?.includes_ijen === true) continue;
    const sentence = copy.fitness?.[String(pkg.physicalDifficulty ?? "").toLowerCase()] ?? "";
    assert.doesNotMatch(sentence, /ijen|physician|screen/i, `${file}: non-Ijen trip would print an Ijen/medical fitness line`);
    checked += 1;
  }
  assert.ok(checked >= 4, `expected >=4 non-Ijen products, got ${checked}`);
}

// One home for the Ijen screening rule on a tour page: "Mandatory Requirements" (owner decision
// 2026-11-20, A1). The Health & safety line, the audience entry and the fitness card do not restate it.
{
  const copy = JSON.parse(await readFile("1-knowledge-and-evidence-core/tours/tour-detail-copy.json", "utf8"));
  for (const [level, sentence] of Object.entries(copy.fitness ?? {})) {
    assert.doesNotMatch(sentence, /screen|physician/i, `fitness.${level}: restates the Ijen screening`);
  }
  for (const file of files) {
    const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
    assert.doesNotMatch(pkg.marketing?.safetyPositioning ?? "", /screening|physician/i, `${file}: safetyPositioning restates the screening`);
    for (const entry of pkg.audienceFit) {
      assert.doesNotMatch(`${entry.label} ${entry.fitReason}`, /screening|physician/i, `${file}: audienceFit ${entry.audienceId} restates the screening`);
    }
    assert.doesNotMatch(JSON.stringify(pkg.travelerRequirements ?? []), /screening/i, `${file}: travelerRequirements restates the screening`);
  }
}

console.log(`audience-fit tests passed (${files.length} products)`);
