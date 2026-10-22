#!/usr/bin/env node
/**
 * build-schema-vocab: turn a schema.org release into the small lookup the vocabulary gate reads.
 *
 *   node scripts/build-schema-vocab.mjs <schemaorg-current-https.jsonld> [out] [version]
 *
 * Source: https://github.com/schemaorg/schemaorg/tree/main/data/releases/<version>/schemaorg-current-https.jsonld
 * Output (default scripts/data/schema-org-vocab.json): for every type its parents and its direct properties.
 * A property is valid on a type when it is direct on that type or on any ancestor (rdfs:domainIncludes).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SOURCE = process.argv[2];
const OUT = process.argv[3] ?? "scripts/data/schema-org-vocab.json";
const VERSION = process.argv[4] ?? "unknown";
if (!SOURCE) {
  console.error("usage: node scripts/build-schema-vocab.mjs <schemaorg-current-https.jsonld> [out] [version]");
  process.exit(1);
}

const asArray = (value) => (value === undefined ? [] : Array.isArray(value) ? value : [value]);
const short = (id) => String(id).replace("schema:", "").replace("https://schema.org/", "").replace("http://schema.org/", "");
const idsOf = (value) => asArray(value).map((v) => short(v?.["@id"] ?? v));

const doc = JSON.parse(await readFile(SOURCE, "utf8"));
const graph = doc["@graph"];
const types = {};
const properties = [];

for (const node of graph) {
  const kinds = asArray(node["@type"]).map(short);
  const name = short(node["@id"]);
  if (kinds.includes("rdfs:Class") || kinds.includes("Class")) {
    types[name] = { parents: idsOf(node["rdfs:subClassOf"]), props: [] };
  } else if (kinds.includes("rdf:Property") || kinds.includes("Property")) {
    properties.push({ name, domains: idsOf(node["schema:domainIncludes"]) });
  }
}
for (const { name, domains } of properties) {
  for (const domain of domains) if (types[domain]) types[domain].props.push(name);
}
for (const type of Object.values(types)) type.props.sort();

await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, `${JSON.stringify({ source: "schema.org", version: VERSION, types })}\n`, "utf8");
console.log(`schema-org-vocab: ${Object.keys(types).length} types, ${properties.length} properties -> ${OUT}`);
