// public/llms.txt prints evidence as "<url> … SHA-256 <hash>". A reader (or an AI) checks a file by hashing what
// the URL serves, so the hash must belong to THAT exact file: a .pdf URL with its preview image's hash would make a
// genuine document look forged. render-llms-txt.mjs pairs them (assetRef); this gate proves the printed result, by
// rebuilding path -> sha256 from the owner files and comparing every pair in the rendered llms.txt (2026-12-10).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SITE = "https://javavolcano-touroperator.com";
const read = (rel) => readFileSync(`${ROOT}${rel}`, "utf8");
const readJson = (rel) => JSON.parse(read(rel));

/** Site path (e.g. /legal/NIB.pdf) -> upper-case sha256, from every owner record that pairs a file with its hash. */
export function knownHashes(docs) {
  const map = new Map();
  const put = (p, h) => {
    if (!p || !/^[0-9a-f]{64}$/i.test(String(h ?? ""))) return;
    const pathOnly = String(p).replace(SITE, "");
    if (!pathOnly.startsWith("/")) return;
    map.set(pathOnly, String(h).toUpperCase());
  };
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    if (n.sha256) {
      // An inventory asset's own file is `preview` (its served path); credentials and people use documentUrl.
      put(n.preview, n.sha256);
      put(n.documentUrl, n.sha256);
      put(n.url, n.sha256);
    }
    Object.values(n).forEach(walk);
  };
  docs.forEach(walk);
  return map;
}

/** Every (url, hash) pair a text prints: the hash goes with the nearest URL before it on the same line. */
export function printedPairs(text) {
  const pairs = [];
  for (const line of text.split("\n")) {
    const re = /(https:\/\/javavolcano-touroperator\.com\/[^\s;,)]+)|SHA-256[:\s]+`?([0-9a-fA-F]{64})/g;
    let lastUrl = null;
    for (const m of line.matchAll(re)) {
      if (m[1]) lastUrl = m[1];
      else if (m[2] && lastUrl) pairs.push({ url: lastUrl, hash: m[2].toUpperCase() });
    }
  }
  return pairs;
}

/** Pairs whose hash differs from the owner record of that exact path. */
export function parityDefects(pairs, known) {
  return pairs
    .filter((p) => known.has(p.url.replace(SITE, "")) && known.get(p.url.replace(SITE, "")) !== p.hash)
    .map((p) => `${p.url} printed with ${p.hash.slice(0, 12)}…, owner record says ${known.get(p.url.replace(SITE, "")).slice(0, 12)}…`);
}

// Injected defects: a PDF printed with its preview's hash is caught; a correct pair passes.
{
  const known = knownHashes([
    { assets: [{ preview: "/legal/X.pdf", sha256: "a".repeat(64) }, { preview: "/legal/X-preview.webp", sha256: "b".repeat(64) }] },
  ]);
  const ok = printedPairs(`- doc ${SITE}/legal/X.pdf; SHA-256 ${"a".repeat(64)}`);
  assert.deepEqual(parityDefects(ok, known), []);
  const swapped = printedPairs(`- doc ${SITE}/legal/X.pdf; SHA-256 ${"b".repeat(64)}`);
  assert.equal(parityDefects(swapped, known).length, 1, "a .pdf URL with its preview image's hash is flagged");
}

// The rendered llms.txt.
{
  const core = "1-knowledge-and-evidence-core";
  const known = knownHashes([
    readJson(`${core}/credentials-and-public-evidence/verify-jvto-assets-inventory.json`),
    readJson(`${core}/credentials-and-public-evidence/credentials.json`),
    readJson(`${core}/organization-identity/organization.json`),
    readJson(`${core}/people-and-crew/people.json`),
  ]);
  const pairs = printedPairs(read("public/llms.txt"));
  assert.ok(pairs.length >= 20, `expected the credential hash lines in llms.txt, found ${pairs.length} pairs`);
  const checked = pairs.filter((p) => known.has(p.url.replace(SITE, "")));
  assert.ok(checked.length >= 20, `expected most printed pairs to have an owner record, found ${checked.length}/${pairs.length}`);
  assert.deepEqual(parityDefects(pairs, known), []);
}

console.log("llms-url-hash-parity.test.mjs: all assertions passed");
