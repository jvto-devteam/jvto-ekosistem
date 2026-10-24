import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Review ratings and counts move with every sync (review-platforms.json is the one owner).
// A figure typed into prose is a second copy: by 2026-10-10 the live site said "Trustpilot 4.8
// (51 reviews)" while the owner file said 4.7 from 61, and a crew table said "4.94/5.0 across 17
// reviews" for a guide with 19 reviews averaging 5.00. Prose may carry a {TOKEN} or no figure at all.
// trust-claims.json is hand-owned since the llm-wiki link was cut and is scanned too; `migration_note` history is out of scope.
const SCANNED = /(?:\.(?:source|content|product-contract)|^trust-claims)\.json$/;
const SKIP_DIRS = new Set(["node_modules", "archive", "5-experience-engine", ".git", "state", "docs", "public"]);
const SKIP_KEYS = new Set(["migration_note"]);
const TYPED_FIGURE = [
  /(?:Trustpilot|Google(?: Maps)?|TripAdvisor)\s*(?:rating\s*)?\d\.\d{1,2}\s*(?:\/|★|stars?|out of)/i,
  /\d\.\d{1,2}\s*[★/]\s*(?:5\s*)?(?:on\s+|from\s+)?(?:Trustpilot|Google|TripAdvisor)/i,
  /\d\.\d{1,2}★/,
  /\d\.\d{1,2}\/5(?:\.0)?\s+(?:across|average|from)\b/i,
  /\(\d+ reviews?[,)]/i,
];

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (SCANNED.test(entry.name)) files.push(full);
  }
};
walk(root);
assert.ok(files.length > 50, "scan found too few files: the guard would pass vacuously");

const strings = (node, trail, out) => {
  if (typeof node === "string") out.push([trail, node]);
  else if (Array.isArray(node)) node.forEach((v, i) => strings(v, `${trail}[${i}]`, out));
  else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) if (!SKIP_KEYS.has(k)) strings(v, `${trail}.${k}`, out);
  }
};

const load = (file) => {
  const out = [];
  strings(JSON.parse(readFileSync(file, "utf8")), "", out);
  return out;
};

{
  const hits = [];
  for (const file of files) {
    for (const [trail, text] of load(file)) {
      if (TYPED_FIGURE.some((re) => re.test(text))) hits.push(`${path.relative(root, file)} ${trail}`);
    }
  }
  assert.deepEqual(hits, [], `review figures typed into prose (use a {TOKEN} or drop the figure):\n${hits.join("\n")}`);
}

{
  // "From IDR 4.05M/pax (2 travelers)" in a contract's seoDescription must be that contract's
  // own 2-traveller tier price (owner decision 2026-10-25: the displayed default is 2 pax;
  // schema lowPrice is unchanged).
  const dir = path.join(root, "2-product-and-commercial-core/tour-products");
  let checked = 0;
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".product-contract.json"))) {
    const contract = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
    const match = /From IDR ([\d.]+)M/.exec(contract.seoDescription ?? "");
    if (!match) continue;
    checked += 1;
    const tier = (contract.offers?.tiers ?? []).find((t) => t.paxMin <= 2 && (t.paxMax === 0 || t.paxMax >= 2));
    assert.equal(
      Math.round(Number(match[1]) * 1_000_000),
      tier?.pricePerPerson,
      `${name}: seoDescription says From IDR ${match[1]}M but the 2-traveller tier is ${tier?.pricePerPerson}`,
    );
  }
  assert.ok(checked > 0, "no contract carries a 'From IDR' price: the check is vacuous");

  // The same rule for the two hub pages: "From IDR …M/pax (2 travelers)" in tours/from-<hub>.source.json
  // must be the lowest 2-traveller tier among that hub's contracts.
  let hubsChecked = 0;
  for (const hub of ["from-bali", "from-surabaya"]) {
    const src = JSON.parse(readFileSync(path.join(root, `1-knowledge-and-evidence-core/tours/${hub}.source.json`), "utf8"));
    const strings = [];
    (function walk(v) {
      if (typeof v === "string") strings.push(v);
      else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k]);
    })(src);
    const prices = readdirSync(dir)
      .filter((n) => n.startsWith(`tours__${hub}__`) && n.endsWith(".product-contract.json"))
      .map((n) => JSON.parse(readFileSync(path.join(dir, n), "utf8")))
      .map((c) => (c.offers?.tiers ?? []).find((t) => t.paxMin <= 2 && (t.paxMax === 0 || t.paxMax >= 2))?.pricePerPerson)
      .filter((p) => typeof p === "number");
    const low = Math.min(...prices);
    for (const text of strings) {
      for (const m of text.matchAll(/From IDR ([\d.]+)M/g)) {
        hubsChecked += 1;
        assert.equal(Math.round(Number(m[1]) * 1_000_000), low, `${hub}.source.json says From IDR ${m[1]}M but the lowest 2-traveller tier of the hub is ${low}`);
      }
    }
  }
  assert.ok(hubsChecked > 0, "no hub source carries a 'From IDR' price: the hub check is vacuous");
}

{
  // Penanjakan viewpoint is 2,770 m; 2,329 m is Mount Bromo itself.
  const hits = [];
  for (const file of files) {
    for (const [trail, text] of load(file)) {
      if (/Penanjakan[^.;|]{0,40}2,329\s?m/i.test(text)) hits.push(`${path.relative(root, file)} ${trail}`);
    }
  }
  assert.deepEqual(hits, [], `Penanjakan given Bromo's 2,329 m height:\n${hits.join("\n")}`);
}

console.log("no-hand-typed-live-numbers.test.mjs: all assertions passed");
