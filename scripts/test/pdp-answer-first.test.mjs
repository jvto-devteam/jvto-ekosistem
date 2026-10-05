import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "2-product-and-commercial-core/tour-products");
const files = readdirSync(dir).filter((f) => f.endsWith(".product-contract.json")).sort();
const contracts = files.map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));

const SE35 = "SE.35/K2/BIDTEK.1/KSA/1/2024";

// Every product page needs an answer block; jvto-web renders this field.
{
  assert.equal(contracts.length, 17, "17 product contracts expected");
  for (const c of contracts) {
    assert.equal(typeof c.answerFirst, "string", `${c.slug}: answerFirst missing`);
    assert.ok(c.answerFirst.trim().length > 0, `${c.slug}: answerFirst empty`);
    assert.equal(c.answerFirst, c.answerFirst.trim(), `${c.slug}: answerFirst has stray whitespace`);
  }
}

// The text must agree with the contract it sits in: duration, origin, end city.
{
  for (const c of contracts) {
    const days = `${c.duration.days} day${c.duration.days === 1 ? "" : "s"}`;
    const nights = `${c.duration.nights} night${c.duration.nights === 1 ? "" : "s"}`;
    assert.ok(c.answerFirst.includes(`${days} and ${nights}`), `${c.slug}: duration disagrees with contract (${days} and ${nights})`);
    assert.ok(c.answerFirst.includes(`from ${c.originCity}`), `${c.slug}: origin city disagrees with contract`);
    assert.ok(c.answerFirst.includes(`ending in ${c.endCity}`), `${c.slug}: end city disagrees with contract`);
  }
}

// Ijen health screening is mandatory for every guest: an Ijen product states it with SE.35,
// and a non-Ijen product says nothing about Ijen at all. No hedged framing either way.
{
  for (const c of contracts) {
    const ijen = c.health_requirements.includes_ijen === true;
    assert.equal(ijen, c.compliance.healthScreeningIncluded === true, `${c.slug}: contract flags disagree`);
    if (ijen) {
      assert.ok(c.answerFirst.includes(SE35), `${c.slug}: Ijen product must cite ${SE35}`);
      assert.ok(c.answerFirst.includes("for every guest"), `${c.slug}: Ijen screening must be stated for every guest`);
    } else {
      assert.ok(!/ijen/i.test(c.answerFirst), `${c.slug}: non-Ijen product must not mention Ijen`);
      assert.ok(!c.answerFirst.includes("SE.35"), `${c.slug}: non-Ijen product must not cite SE.35`);
    }
    assert.ok(!/when required|where applicable|if (?:thresholds|required)/i.test(c.answerFirst), `${c.slug}: hedged health-certificate framing`);
  }
}

// No retired product names, no live-number tokens (this field is plain text), no validity window for the certificate.
{
  for (const c of contracts) {
    assert.ok(!/Travel Credit/i.test(c.answerFirst), `${c.slug}: retired credit name`);
    assert.ok(!/[{}]/.test(c.answerFirst), `${c.slug}: token in plain-text field`);
    assert.ok(!/valid for|validity|expires?/i.test(c.answerFirst), `${c.slug}: certificate validity window is not sourced`);
  }
}

// Inclusions named in the text must exist in the contract's own inclusions.
{
  for (const c of contracts) {
    const inc = c.inclusions.join(" | ");
    if (c.answerFirst.includes("4WD jeep")) assert.ok(/4WD/i.test(inc), `${c.slug}: jeep claimed but not in inclusions`);
    if (c.answerFirst.includes("gas masks")) assert.ok(/Gas Mask/i.test(inc), `${c.slug}: gas masks claimed but not in inclusions`);
    if (c.answerFirst.includes("with breakfast")) {
      assert.ok(c.inclusions.some((x) => /Accommodation/i.test(x) && /breakfast/i.test(x)), `${c.slug}: breakfast claimed but not in inclusions`);
    }
  }
}

console.log("pdp-answer-first.test.mjs: all assertions passed");
