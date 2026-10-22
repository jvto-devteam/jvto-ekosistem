import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { payloadText } from "../lib/schema-evidence-helpers.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ORIGIN = "https://javavolcano-touroperator.com";
const page = (file) => readJson(`5-experience-engine/json-ld/pages/${file}.schema-output.json`).json_ld["@graph"].find((n) => n["@id"].endsWith("#webpage"));

// /why-jvto/our-story names the Stefan Loose guidebook in its text; the page graph cites it with the ISBN the organization
// record holds, and points at the page that shows the scans instead of claiming media the page itself does not show.
{
  const source = readJson("1-knowledge-and-evidence-core/why-jvto/our-story.source.json");
  const organization = readJson("1-knowledge-and-evidence-core/organization-identity/organization.json");
  const book = organization.subjectOf.find((s) => s.type === "Book");
  assert.ok(payloadText(source).includes("Stefan Loose"), "the text names the guidebook the graph cites");
  const webpage = page("why-jvto__our-story");
  const cited = [].concat(webpage.citation ?? []).find((c) => c["@type"] === "Book");
  assert.ok(cited, "our-story cites the guidebook");
  assert.equal(cited.isbn, book.isbn);
  assert.equal(cited.name, book.name);
  assert.ok([].concat(webpage.significantLink ?? []).includes(`${ORIGIN}/verify-jvto/history-artifacts`), "points at the artifacts page");
  assert.equal(webpage.associatedMedia, undefined, "no media the page does not show");
}

console.log("brand-pages-schema.test.mjs: all assertions passed");
