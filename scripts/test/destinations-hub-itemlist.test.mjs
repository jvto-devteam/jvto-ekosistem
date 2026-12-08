// T41 (audit pack 2026-12-08): the /destinations hub lists its five pillars once, in the order the
// source gives, and each item is the pillar's own #attraction node; the H1 lives in the source.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const source = read("1-knowledge-and-evidence-core/destinations/index.source.json");
const graph = read("5-experience-engine/json-ld/pages/destinations.schema-output.json").json_ld["@graph"];
const order = source.content.payload.pageContent.destinationOrder;

assert.ok(source.content.payload.pageContent.hero?.heading?.trim(), "hub H1 is authored in the source (pageContent.hero.heading)");
assert.equal(order.length, 5, "five pillars in destinationOrder");

const page = graph.find((n) => n["@id"].endsWith("/destinations#webpage"));
const list = graph.find((n) => n["@type"] === "ItemList");
assert.ok(list, "hub graph has an ItemList");
assert.equal(page.mainEntity?.["@id"], list["@id"], "the CollectionPage points at the list");
assert.equal(list.numberOfItems, order.length);
assert.deepEqual(
  list.itemListElement.map((e) => e.item["@id"]),
  order.map((slug) => `https://javavolcano-touroperator.com/destinations/${slug}#attraction`),
  "items follow destinationOrder and use each pillar's #attraction id",
);
for (const [i, e] of list.itemListElement.entries()) {
  assert.equal(e.position, i + 1);
  const pillar = read(`1-knowledge-and-evidence-core/destination-knowledge/${order[i]}.content.json`);
  assert.equal(e.name, pillar.name, `item ${i + 1} name comes from the pillar`);
  // The same id must exist on the pillar's own page, or the join is fiction.
  const pillarGraph = read(`5-experience-engine/json-ld/pages/destinations__${order[i]}.schema-output.json`).json_ld["@graph"];
  assert.ok(JSON.stringify(pillarGraph).includes(`"@id":"${e.item["@id"]}"`), `${order[i]} graph defines ${e.item["@id"]}`);
}

console.log("destinations-hub-itemlist.test.mjs: all assertions passed");
