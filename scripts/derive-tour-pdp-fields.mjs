// Writes the tour PDP v2 blocks into the 17 product contracts (plan fase 3A). Additive: no field that
// jvto-web v1 reads is changed; the one removal is the aggregateRating {0,0} placeholder, which no reader
// in either repo consumes (the PDP rating comes from the TouristTrip node built from reviews.json).
//
//   node scripts/derive-tour-pdp-fields.mjs            # dry run: prints what would change
//   node scripts/derive-tour-pdp-fields.mjs --write    # writes the contracts
//
// Re-run after a destination pdpModule, an itinerary day, a price tier, a rule file the derived FAQs read
// (vehicle plans, closure plan B, deposit rules) or the tour-detail-copy.json derivedFaq templates change; tour-pdp-v2-contract.test.mjs fails
// until the contracts match their derivation again.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REVIEWS, TP, deriveAll, deriveFeaturedReviews, loadDeriveContext, loadFaqContext, loadModules, mergeContractFaqs, readJson, serializeLike } from "./lib/tour-pdp-fields.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const write = process.argv.includes("--write");
const modules = loadModules(root);
const ctx = loadDeriveContext(root);
// faqs: the ONE array behind the visible "Tour FAQs" section and FAQPage on the PDP. Hand-written items stay first
// and verbatim; derived items (derived: true, from tour-detail-copy.json derivedFaq templates) are rebuilt each run.
const faqCtx = loadFaqContext(root);
// featuredReviews is picked from reviews.json at derive time (ids only); the test checks validity, not the pick,
// so a newly synced review never fails a deploy. Re-run this script to refresh the pick.
const reviewsDoc = readJson(root, REVIEWS);

let changed = 0;
for (const name of readdirSync(path.join(root, TP)).filter((n) => n.endsWith(".product-contract.json")).sort()) {
  const file = path.join(root, TP, name);
  const original = readFileSync(file, "utf8");
  const contract = JSON.parse(original);
  const derived = { ...deriveAll(contract, modules, ctx), featuredReviews: deriveFeaturedReviews(contract, reviewsDoc), faqs: mergeContractFaqs(contract, faqCtx) };
  const next = { ...contract };
  const isPlaceholderRating = (r) => r && Number(r.ratingValue) === 0 && Number(r.reviewCount) === 0;
  if (isPlaceholderRating(next.aggregateRating)) delete next.aggregateRating;
  Object.assign(next, derived);
  const out = serializeLike(original, next);
  if (out !== original) {
    changed++;
    console.log(`${write ? "wrote" : "would write"} ${name}: destinations ${derived.destinationModules.join(",")} overall ${derived.difficulty.overall} gear ${derived.gearItems.length} faqs ${derived.faqs.length} (${derived.faqs.filter((f) => f.derived).length} derived) blockers ${derived.publicationBlockers.map((b) => b.id).join(",")}`);
    if (write) writeFileSync(file, out);
  }
}
console.log(`${changed} contract(s) ${write ? "written" : "differ"}`);
