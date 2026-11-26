import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

const index = await readJson("5-experience-engine/json-ld/schema-types-index.json");
const home = await readJson("5-experience-engine/json-ld/pages/home.schema-output.json");
const reviews = await readJson("5-experience-engine/json-ld/pages/why-jvto__reviews.schema-output.json");

const organization = home.json_ld["@graph"].find((node) =>
  Array.isArray(node["@type"])
    ? node["@type"].includes("Organization")
    : node["@type"] === "Organization",
);
// Decision org-rating-removed (2026-11-26): the Organization node carries no rating.
assert.equal("aggregateRating" in organization, false);

assert.ok(
  reviews.json_ld["@graph"].some((node) => node["@type"] === "ItemList" && String(node["@id"]).endsWith("#review-index")),
  "the review hub graph must list the review detail pages in one ItemList",
);

assert.match(index.knownOmissions.AggregateRating, /org-rating-removed/);
assert.match(index.knownOmissions.AggregateRating, /NOT emitted on Organization/);
assert.match(index.knownOmissions.Review, /emitted/i);
assert.doesNotMatch(index.knownOmissions.AggregateRating, /intentionally absent from every schema-output\.json/i);
assert.doesNotMatch(index.knownOmissions.Review, /intentionally absent from every schema-output\.json/i);

console.log("schema-types-index.test.mjs: all assertions passed");
