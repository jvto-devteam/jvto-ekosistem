import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ORG_ID } from "../lib/build-organization.mjs";

// The 2-traveller price is only machine-readable if each tier Offer says which party
// sizes it covers. Every PDP schema Offer must carry eligibleQuantity matching its tier
// (maxValue omitted for the open-ended "11+" tier, paxMax 0), and the TouristTrip node
// must name the Organization @id as provider. lowPrice is checked unchanged too: the
// display moved to 2 pax, the schema did not.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const contractsDir = path.join(root, "2-product-and-commercial-core/tour-products");
const pagesDir = path.join(root, "5-experience-engine/json-ld/pages");
const read = (p) => JSON.parse(readFileSync(p, "utf8"));

const files = readdirSync(contractsDir).filter((f) => f.endsWith(".product-contract.json"));
assert.ok(files.length >= 17, `expected 17 contracts, found ${files.length}`);

let offers = 0;
for (const file of files) {
  const contract = read(path.join(contractsDir, file));
  const out = read(path.join(pagesDir, file.replace(".product-contract.json", ".schema-output.json")));
  const graph = out.json_ld["@graph"];

  const trip = graph.find((n) => [].concat(n["@type"]).includes("TouristTrip") && String(n["@id"]).endsWith("#tour"));
  assert.ok(trip, `${file}: no main TouristTrip node`);
  assert.deepEqual(trip.provider, { "@id": ORG_ID }, `${file}: TouristTrip.provider must reference ${ORG_ID}`);
  assert.ok(graph.some((n) => n["@id"] === ORG_ID), `${file}: provider @id does not resolve in the graph`);

  const agg = graph.find((n) => n["@type"] === "AggregateOffer");
  assert.ok(agg, `${file}: no AggregateOffer`);
  assert.equal(agg.lowPrice, contract.offers.aggregateOffer.lowPrice, `${file}: lowPrice changed`);
  assert.equal(agg.offers.length, contract.offers.tiers.length, `${file}: offer count differs from tiers`);

  for (const tier of contract.offers.tiers) {
    const offer = agg.offers.find((o) => o.sku === tier.sku);
    assert.ok(offer, `${file}: no Offer for ${tier.sku}`);
    assert.equal(offer.price, tier.pricePerPerson, `${file} ${tier.sku}: price changed`);
    const q = offer.eligibleQuantity;
    assert.equal(q?.["@type"], "QuantitativeValue", `${file} ${tier.sku}: eligibleQuantity missing`);
    assert.equal(q.minValue, tier.paxMin, `${file} ${tier.sku}: minValue`);
    if (tier.paxMax > 0) assert.equal(q.maxValue, tier.paxMax, `${file} ${tier.sku}: maxValue`);
    else assert.equal("maxValue" in q, false, `${file} ${tier.sku}: open-ended tier must omit maxValue`);
    offers += 1;
  }
}
assert.ok(offers > 0, "no offers checked");

console.log(`tour-offer-eligible-quantity.test.mjs: all assertions passed (${files.length} tours, ${offers} offers)`);
