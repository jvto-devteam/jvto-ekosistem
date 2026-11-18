// One rule for a closure, one home: the two force-majeure clauses in
// policies/booking-payment-cancellation.source.json. Every other hand-authored
// file that states a closure remedy must project those clauses and may not
// carry a remedy the policy does not grant (brief v1.3 finding P01).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const CORE1 = "1-knowledge-and-evidence-core";

const policyText = read(`${CORE1}/policies/booking-payment-cancellation.source.json`);
const policy = JSON.parse(policyText);

function gridItem(title) {
  const section = policy.content.payload.sections.find((s) => s.id === "lifetime-package-guarantee");
  assert.ok(section, "policy section lifetime-package-guarantee exists");
  const grid = section.blocks.find((b) => b.type === "grid");
  const item = grid.items.find((i) => i.title === title);
  assert.ok(item, `policy grid item "${title}" exists`);
  return item.text;
}

const BEFORE = gridItem("Destination force majeure before Day 1");
const AFTER = gridItem("Destination force majeure after Day 1 begins");

{
  // The policy itself: before Day 1 is credit, after Day 1 is alternative then component refund.
  assert.match(BEFORE, /converted into Lifetime Package Credit/);
  assert.match(AFTER, /alternative route or activity of equal standard/);
  assert.match(AFTER, /refund of the affected component/);
}

// Phrases that state a remedy the policy does not contain.
const FOREIGN = [
  "unused portion",
  "non-recoverable",
  "net of third-party",
  "you choose between",
  "partial/full cash refund",
];

const PROJECTIONS = [
  `${CORE1}/tours/faq-spine/tour-spine-faq.source.json`,
  `${CORE1}/travel-guide/weather-and-closures.source.json`,
  `${CORE1}/narrative-claims/narrative-claims.json`,
  `${CORE1}/home/index.source.json`,
  "4-operations-core/closure-and-plan-b/closure-plan-b-rules.json",
];

for (const file of PROJECTIONS) {
  const text = read(file).toLowerCase();
  for (const phrase of FOREIGN) {
    assert.ok(!text.includes(phrase), `${file} states a closure remedy the policy does not grant: "${phrase}"`);
  }
}

{
  // The PDP closure FAQ carries both clauses in the policy's own terms.
  const spine = JSON.parse(read(`${CORE1}/tours/faq-spine/tour-spine-faq.source.json`));
  const items = spine.items ?? spine.faqs ?? spine.questions;
  const item = items.find((i) => i.id === "tour-volcano-closure");
  assert.ok(item, "tour-volcano-closure exists");
  assert.match(item.answer_template, /before Day 1/);
  assert.match(item.answer_template, /converted into \{\{policy\.credit_product\}\}/);
  assert.match(item.answer_template, /alternative route or activity of equal standard/);
  assert.match(item.answer_template, /refund of the affected component/);
}

{
  // The weather guide and the ops rule name the same two outcomes.
  for (const file of [
    `${CORE1}/travel-guide/weather-and-closures.source.json`,
    "4-operations-core/closure-and-plan-b/closure-plan-b-rules.json",
  ]) {
    const text = read(file);
    assert.ok(text.includes("Lifetime Package Credit"), `${file} names Lifetime Package Credit for a whole-tour closure before Day 1`);
    assert.ok(text.includes("refund of the affected component"), `${file} names the after-Day-1 component refund`);
  }
}

console.log("closure-remedy-single-rule.test.mjs: all assertions passed");
