import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

// Every phrase in governance.json prohibitedWording is banned from the text visitors read:
// page sources, product contracts and the organization identity file (footer trust tiles).
// A claim boundary that lives only in the registry protects nothing.
const governance = JSON.parse(await readFile("1-knowledge-and-evidence-core/evidence-amplification/governance.json", "utf8"));
const phrases = Object.values(governance.prohibitedWording).flat().map((p) => p.toLowerCase());
assert.ok(phrases.includes("maximum safety"), "maximum safety must stay prohibited");

async function walk(dir, match) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full, match)));
    else if (match(entry.name)) out.push(full);
  }
  return out;
}

const files = [
  ...(await walk("1-knowledge-and-evidence-core", (n) => n.endsWith(".source.json"))),
  ...(await walk("2-product-and-commercial-core/tour-products", (n) => n.endsWith(".product-contract.json"))),
  "1-knowledge-and-evidence-core/organization-identity/organization.json",
];

const hits = [];
for (const file of files) {
  const text = (await readFile(file, "utf8")).toLowerCase();
  for (const phrase of phrases) if (text.includes(phrase)) hits.push(`${file}: "${phrase}"`);
}
assert.deepEqual(hits, [], `prohibited wording in visible sources:\n${hits.join("\n")}`);

console.log(`prohibited-wording-visible.test.mjs: all assertions passed (${files.length} files, ${phrases.length} phrases)`);
