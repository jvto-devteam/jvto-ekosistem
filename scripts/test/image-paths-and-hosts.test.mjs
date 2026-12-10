// Images and evidence paths, 2026-12-10. image-rights-gate.test.mjs already requires the five licence fields; this
// gate adds what it does not check: `creator` is never a bare string, no image or link points at a dead or retired
// host as a current address, and every evidence preview the /verify-jvto/legal page prints is a file the inventory
// lists (five .png paths there named files the inventory only holds as .webp). Proven with injected defects first.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const readJson = (rel) => JSON.parse(readFileSync(`${ROOT}${rel}`, "utf8"));
const EVIDENCE = "1-knowledge-and-evidence-core/credentials-and-public-evidence";
const PAGES = "5-experience-engine/json-ld/pages";

/** Hosts that no longer serve JVTO's or the authority's pages. bbksdajatim.org now redirects to an unrelated site. */
export const DEAD_HOSTS = ["legacy.javavolcano-touroperator.com", "bbksdajatim.org", "java-tour.com"];
/** Keys that record a past address on purpose (historical record, not a current link). */
const HISTORICAL_KEYS = new Set(["archivedUrl", "archived_url", "archivedNote", "superseded_url"]);

/** ImageObjects whose creator is missing or a plain string. */
export function creatorDefects(graph, where = "graph") {
  const out = [];
  const walk = (n, k) => {
    if (Array.isArray(n)) return n.forEach((x) => walk(x, k));
    if (!n || typeof n !== "object") return;
    if ([].concat(n["@type"] ?? []).includes("ImageObject") && typeof n.creator === "string") {
      out.push(`${where}: ${n.contentUrl ?? n.url} has a string creator`);
    }
    for (const [key, v] of Object.entries(n)) walk(v, key);
  };
  walk(graph);
  return out;
}

/** String values (outside historical keys) that name a dead host. */
export function deadHostDefects(value, where = "doc") {
  const out = [];
  const walk = (n, key) => {
    if (HISTORICAL_KEYS.has(key)) return;
    if (typeof n === "string") {
      for (const h of DEAD_HOSTS) if (n.includes(`//${h}`) || n.includes(`//www.${h}`)) out.push(`${where}.${key}: ${h}`);
      return;
    }
    if (Array.isArray(n)) return n.forEach((x) => walk(x, key));
    if (n && typeof n === "object") for (const [k, v] of Object.entries(n)) walk(v, k);
  };
  walk(value, "");
  return out;
}

/** Legal-page preview paths the inventory does not list. */
export function missingPreviews(legalSource, inventory) {
  const listed = new Set();
  JSON.stringify(inventory, (k, v) => {
    if (k === "preview" && typeof v === "string") listed.add(v);
    return v;
  });
  return (legalSource.content?.payload?.pageContent?.forensicAnchors ?? [])
    .map((a) => a.imagePath)
    .filter((p) => p && !listed.has(p));
}

// Injected defects.
{
  assert.deepEqual(creatorDefects({ "@type": "ImageObject", url: "u", creator: { "@id": "o" } }), []);
  assert.equal(creatorDefects({ "@graph": [{ "@type": "ImageObject", url: "u", creator: "JVTO" }] }).length, 1);
  assert.equal(deadHostDefects({ a: { url: "https://bbksdajatim.org/x" } }).length, 1);
  assert.equal(deadHostDefects({ img: "https://legacy.javavolcano-touroperator.com/a.png" }).length, 1);
  assert.deepEqual(deadHostDefects({ archivedUrl: "https://bbksdajatim.org/x", url: "https://ksdae.kehutanan.go.id/x" }), []);
  const inv = { assets: [{ preview: "/legal/A.webp" }] };
  const legal = (p) => ({ content: { payload: { pageContent: { forensicAnchors: [{ imagePath: p }] } } } });
  assert.deepEqual(missingPreviews(legal("/legal/A.webp"), inv), []);
  assert.deepEqual(missingPreviews(legal("/legal/A.png"), inv), ["/legal/A.png"]);
}

// Real files.
{
  const inventory = readJson(`${EVIDENCE}/verify-jvto-assets-inventory.json`);
  assert.deepEqual(missingPreviews(readJson(`${EVIDENCE}/verify-jvto-pages/legal.source.json`), inventory), []);

  const creators = [];
  const hosts = [];
  let images = 0;
  for (const f of readdirSync(`${ROOT}${PAGES}`).filter((x) => x.endsWith(".schema-output.json"))) {
    const graph = readJson(`${PAGES}/${f}`).json_ld;
    images += (JSON.stringify(graph).match(/"ImageObject"/g) ?? []).length;
    creators.push(...creatorDefects(graph, f));
    hosts.push(...deadHostDefects(graph, f));
  }
  assert.ok(images > 400, `expected the rendered ImageObjects, found ${images}`);
  assert.deepEqual(creators, []);
  assert.deepEqual(hosts, [], "a rendered page graph links a dead host as a current address");
  // Owner evidence files that feed the pages: the same rule.
  for (const rel of [
    `${EVIDENCE}/verify-jvto-pages/legal.source.json`,
    `${EVIDENCE}/corroboration-ledger.json`,
    "1-knowledge-and-evidence-core/travel-guide/weather-and-closures.source.json",
  ]) {
    assert.deepEqual(deadHostDefects(readJson(rel), rel), []);
  }
}

console.log("image-paths-and-hosts.test.mjs: all assertions passed");
