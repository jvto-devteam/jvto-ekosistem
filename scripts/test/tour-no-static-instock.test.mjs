import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Plan fase 3A item 6b + owner pack validate.mjs "jsonld_has_no_static_instock": while a product's
// availability.status is on_request (no availability adapter), no tour output may claim InStock.
// The PDP Offer omits `availability` instead (no synthetic PreOrder either).
//
// NOT in the test:schema chain yet: it is red until the schema/feed lane changes build-tourist-trip.mjs.
// Append it to test:schema in the same commit that turns it green.

const root = process.env.TOUR_PDP_ROOT ? path.resolve(process.env.TOUR_PDP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TP = "2-product-and-commercial-core/tour-products";
const PAGES = "5-experience-engine/json-ld/pages";

const onRequest = new Set(
  readdirSync(path.join(root, TP))
    .filter((n) => n.endsWith(".product-contract.json"))
    .map((n) => JSON.parse(readFileSync(path.join(root, TP, n), "utf8")))
    // on_request (no adapter) and calendar (ops closure calendar + lead time, plan fase 4) are both
    // non-stock states: neither may surface as InStock/PreOrder.
    .filter((c) => ["on_request", "calendar"].includes(c.availability?.status ?? "on_request"))
    .map((c) => c.slug.replaceAll("/", "__")),
);
assert.equal(onRequest.size, 17, "all 17 products are on_request or calendar");

const offenders = [];
for (const name of readdirSync(path.join(root, PAGES)).filter((n) => /^tours__/.test(n))) {
  const text = readFileSync(path.join(root, PAGES, name), "utf8");
  const n = (text.match(/schema\.org\/(InStock|PreOrder)/g) ?? []).length;
  if (n) offenders.push(`${name}: ${n}`);
}
assert.deepEqual(offenders, [], `tour JSON-LD outputs claim InStock/PreOrder while on_request:\n${offenders.join("\n")}`);

console.log("tour-no-static-instock.test.mjs: all assertions passed");
