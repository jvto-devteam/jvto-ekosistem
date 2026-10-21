import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Every SHA-256 printed on /verify-jvto/legal must be one the repo itself records (inventory or credentials).
// Measured 2026-10-22: the Detik.com and Radar Jember rows carried hashes that matched no file on disk and no record.
const dir = "1-knowledge-and-evidence-core/credentials-and-public-evidence/";
const read = (name) => JSON.parse(readFileSync(dir + name, "utf8"));
const known = new Set();
for (const asset of read("verify-jvto-assets-inventory.json").assets_inventory ?? []) if (asset.sha256) known.add(asset.sha256.toLowerCase());
for (const credential of read("credentials.json").credentials ?? []) if (credential.sha256) known.add(credential.sha256.toLowerCase());

{
  const text = readFileSync(dir + "verify-jvto-pages/legal.source.json", "utf8");
  const printed = [...text.matchAll(/[0-9a-f]{64}/g)].map((m) => m[0]);
  assert.ok(printed.length >= 7, "legal.source.json prints its hash table");
  for (const hash of new Set(printed)) assert.ok(known.has(hash), `legal.source.json prints ${hash}, which no inventory or credential record holds`);
}

// The rating footer names the platform build-organization actually uses for AggregateRating.
{
  const text = readFileSync(dir + "verify-jvto-pages/verify-jvto.source.json", "utf8");
  assert.ok(!text.includes("Trustpilot is the schema-primary source"), "Google Maps, not Trustpilot, is the schema-primary rating source");
}

console.log("legal-hash-table.test.mjs: all assertions passed");
