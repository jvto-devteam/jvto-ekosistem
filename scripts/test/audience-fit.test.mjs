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

console.log(`audience-fit tests passed (${files.length} products)`);
