#!/usr/bin/env node
// Read-only audit of the SOURCE content: the same sentence (exact or near) written
// in two different fields of one file. This finds the cause that renders as
// "the page says it twice", before it reaches the site:
//   B. data repeated across fields   (summary vs answerFirst vs description ...)
//   C. narrative written twice in different fields (overview vs practical ...)
// Render-layer duplication (a component printing one field twice) is NOT visible
// here; that lives in jvto-web (scripts/audit-duplicate-narrative.mjs).
//
//   node scripts/audit-duplicate-content.mjs [--min=0.7] [--group=destinations|tours|pages|all]
//                                            [--file=<substring>] [--json] [--fail-on-found]
//
// ADVISORY by default (exit 0), like Fact Density. --fail-on-found exits 1 when
// any pair is reported, for a future gate. Writes nothing.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) ?? "").split("=")[1] ?? d;
const flag = (n) => process.argv.includes(`--${n}`);

const MIN = Number(arg("min", "0.7"));
const GROUP = arg("group", "all");
const FILE = arg("file", "");
const MIN_LEN = 45; // characters per sentence
const MIN_WORDS = 8; // distinct 4+ letter words per sentence

// group -> [directory, filename pattern]
const GROUPS = {
  destinations: [
    ["1-knowledge-and-evidence-core/destination-knowledge", /\.content\.json$/],
  ],
  tours: [["2-product-and-commercial-core/tour-products", /\.product-contract\.json$/]],
  pages: [
    ["1-knowledge-and-evidence-core/home", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/why-jvto", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/travel-guide", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/markets", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/policies", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/contact", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/isic", /\.source\.json$/],
    ["1-knowledge-and-evidence-core/tours", /\.source\.json$/],
  ],
};

// Path segments that carry machine data, metadata or intentionally repeated text
// (meta/SEO copy restates the page by design; schema nodes mirror visible fields).
const SKIP_SEGMENT =
  /^(schema_json|schema_version|source_trace|output_targets|cms|seo|seo_title|seo_description|meta|schemaFacts|@.*|id|slug|route|canonical.*|.*url|.*image.*|.*Url|hero_meta_override|gallery|.*_ref|.*Ref|src)$/i;

function* files(dir, pattern) {
  const abs = join(ROOT, dir);
  let names;
  try {
    names = readdirSync(abs);
  } catch {
    return;
  }
  for (const n of names) {
    const p = join(abs, n);
    if (statSync(p).isDirectory()) yield* files(join(dir, n), pattern);
    else if (pattern.test(n)) yield p;
  }
}

function* leaves(node, path = []) {
  if (typeof node === "string") {
    yield { path: path.join("."), text: node };
  } else if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) yield* leaves(node[i], [...path.slice(0, -1), `${path.at(-1) ?? ""}[${i}]`]);
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (SKIP_SEGMENT.test(k)) continue;
      yield* leaves(v, [...path, k]);
    }
  }
}

const clean = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_`#>]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const sentencesOf = (s) =>
  clean(s)
    .split(/(?<=[.!?])\s+|\n+/)
    .map((x) => x.trim())
    .filter((x) => x.length >= MIN_LEN && isProse(x));
// Machine strings (paths, refs, filenames) are not narrative.
const isProse = (s) =>
  s.split(" ").length >= 7 && !/\.(json|webp|jpe?g|png|md)|\/uploads\/|^https?:/i.test(s);
const wordsOf = (s) => new Set(s.toLowerCase().match(/[a-z0-9]{4,}/g) ?? []);

function auditFile(abs) {
  let json;
  try {
    json = JSON.parse(readFileSync(abs, "utf8"));
  } catch {
    return [];
  }
  const items = [];
  for (const { path, text } of leaves(json)) {
    for (const s of sentencesOf(text)) {
      const w = wordsOf(s);
      if (w.size >= MIN_WORDS) items.push({ path, s, w });
    }
  }
  const out = [];
  const seen = new Set();
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      if (a.path === b.path) continue; // same field: not cross-field duplication
      let inter = 0;
      for (const w of a.w) if (b.w.has(w)) inter++;
      const jac = inter / (a.w.size + b.w.size - inter);
      if (jac < MIN) continue;
      const key = `${a.path}|${b.path}`;
      if (seen.has(key)) continue; // one report per field pair
      seen.add(key);
      out.push({ jac: Number(jac.toFixed(2)), a: { path: a.path, s: a.s }, b: { path: b.path, s: b.s } });
    }
  }
  return out.sort((x, y) => y.jac - x.jac);
}

const groups = GROUP === "all" ? Object.keys(GROUPS) : [GROUP];
if (groups.some((g) => !GROUPS[g])) {
  console.error(`unknown --group. one of: all, ${Object.keys(GROUPS).join(", ")}`);
  process.exit(2);
}

const report = [];
let scanned = 0;
for (const g of groups) {
  for (const [dir, pattern] of GROUPS[g]) {
    for (const abs of files(dir, pattern)) {
      const rel = relative(ROOT, abs).replace(/\\/g, "/");
      if (FILE && !rel.includes(FILE)) continue;
      scanned++;
      const pairs = auditFile(abs);
      if (pairs.length) report.push({ group: g, file: rel, pairs });
    }
  }
}

if (flag("json")) {
  console.log(JSON.stringify({ scanned, minJaccard: MIN, files: report }, null, 2));
} else {
  for (const r of report) {
    console.log(`\n[${r.group}] ${r.file}  (${r.pairs.length} field pair${r.pairs.length > 1 ? "s" : ""})`);
    for (const p of r.pairs.slice(0, 6)) {
      console.log(`  ${p.jac}  ${p.a.path}\n        ${p.a.s.slice(0, 90)}\n        ${p.b.path}\n        ${p.b.s.slice(0, 90)}`);
    }
    if (r.pairs.length > 6) console.log(`  ... +${r.pairs.length - 6} more`);
  }
  const total = report.reduce((n, r) => n + r.pairs.length, 0);
  console.log(`\n${report.length}/${scanned} files with the same sentence in two fields (jaccard >= ${MIN}); ${total} field pairs. Advisory.`);
}
process.exit(flag("fail-on-found") && report.length ? 1 : 0);
