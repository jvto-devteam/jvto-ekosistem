import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// A volcano's alert level changes daily and has one source, the status feed. A product contract may explain how JVTO
// follows it, never state a level with a date: that sentence goes stale and then reads as current fact on 16 pages.
const DIR = "2-product-and-commercial-core/tour-products";
const DATED = /As of 20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]/;
const LEVEL = /Level (I|II|III|IV)\b|Waspada|Siaga|Awas/;

const offenders = [];
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".product-contract.json"))) {
  const contract = JSON.parse(readFileSync(path.join(DIR, file), "utf8"));
  for (const faq of contract.faqs ?? []) {
    const text = `${faq.question} ${faq.answer}`;
    if (DATED.test(text) && LEVEL.test(text)) offenders.push(`${file}: ${faq.question}`);
  }
}
assert.deepEqual(offenders, [], "a dated alert level is typed in a product contract; point to /ops/volcanic-status.json instead");

console.log("no-dated-volcano-status.test.mjs: all assertions passed");
