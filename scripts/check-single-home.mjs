// One fact, one home. Reads the sources of one page family and finds sentences and topics printed on
// more than one page (or twice on one page): the cause of the pile-up, because nothing compared pages
// with each other while they were being written. Exact, near-identical and same-topic text is reported.
//
//   node scripts/check-single-home.mjs --family=travel-guide                  list groups, exit 1 if one is NEW
//   node scripts/check-single-home.mjs --family=travel-guide --write-baseline record today's groups (may only shrink)
//   node scripts/check-single-home.mjs --family=all                           every family, one after the other
//   node scripts/check-single-home.mjs --within-file [--min=0.7] [--group=destinations|tours|pages|all]
//                                      [--file=<substring>] [--json] [--fail-on-found]
//        the same sentence in two fields of ONE source file (summary vs answerFirst, overview vs practical);
//        advisory (exit 0) unless --fail-on-found; writes nothing.
//
// answerFirst / meta text is excluded on purpose: a page may restate its own answer.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { resolveRosterTokens } from "./lib/crew-review-tokens.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORE = "1-knowledge-and-evidence-core";
// family name -> source folder (the same folders scripts/render-web-content-sources.mjs reads)
export const FAMILIES = {
  "travel-guide": `${CORE}/travel-guide`,
  "why-jvto": `${CORE}/why-jvto`,
  policies: `${CORE}/policies`,
  markets: `${CORE}/markets`,
  blog: `${CORE}/blog`,
  "verify-jvto": `${CORE}/credentials-and-public-evidence/verify-jvto-pages`,
  destinations: `${CORE}/destinations`,
  contact: `${CORE}/contact`,
  isic: `${CORE}/isic`,
  tours: `${CORE}/tours`,
  home: `${CORE}/home`,
};
// Pages built from one template on purpose (a person's profile, a market's landing page) share standard
// sentences by design; they are compared with nothing. Keep this list short and give the reason.
const TEMPLATED = [new RegExp("^/why-jvto/our-team/[^/]+$"), new RegExp("^/markets/[^/]+$")];
export const baselinePath = (family) =>
  family === "travel-guide"
    ? path.join(root, "scripts/test/single-home-baseline.json")
    : path.join(root, `scripts/test/single-home-baseline.${family}.json`);
export const BASELINE_PATH = baselinePath("travel-guide");
const MIN_WORDS = 8;
const NEAR = 0.8;

const plain = (s) =>
  String(s)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#|]/g, " ")
    .replace(/https?:\/\/\S+/g, " ");
const words = (s) => plain(s).toLowerCase().match(/[a-z0-9À-￿]+/g) ?? [];

function sentencesOf(text) {
  return plain(text)
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => words(s).length >= MIN_WORDS);
}

function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

/** Visible blocks of one source: { where, text }. Meta, hero, headings and cta are not counted. */
export function blocksOf(source) {
  const page = source.route ?? source.slug;
  const blocks = [];
  const payload = source.content?.payload ?? {};
  (payload.sections ?? []).forEach((section) => {
    const where = `${page}#${section.id}`;
    if (section.body_md) blocks.push({ where, text: section.body_md });
    strings(section.blocks).forEach((t) => blocks.push({ where, text: t }));
    strings(section.items).forEach((t) => blocks.push({ where, text: t }));
  });
  const pc = payload.pageContent ?? {};
  for (const key of ["rulebookCards", "destinationGuides", "packingCard", "extraPracticalCards", "checklistItems", "articles"]) {
    [].concat(pc[key] ?? []).forEach((card, i) => {
      if (card?.desc) blocks.push({ where: `${page}#card-${key}-${i}`, text: card.desc });
    });
  }
  (source.faq?.payload?.items ?? []).forEach((item, i) => {
    blocks.push({ where: `${page}#faq-${i}`, text: item.answer ?? "" });
  });
  // other families keep text under other keys (lede, layout, members, ...); sections and pageContent are done above
  for (const [k, v] of Object.entries(payload)) {
    if (k === "sections" || k === "pageContent" || NON_TEXT_KEYS.has(k)) continue;
    strings(v).forEach((t) => blocks.push({ where: `${page}#${k}`, text: t }));
  }
  return blocks;
}

const NON_TEXT_KEYS = new Set(["frontmatter", "meta", "lastReviewed", "owner", "reviewStatus", "source", "readingTime", "layout", "ctas", "hero", "heroChip"]);
const key = (fp) => createHash("sha1").update(fp).digest("hex").slice(0, 10);

/** Groups of sentences that appear in two or more places. */
export function findSingleHomeViolations(sources) {
  const items = [];
  for (const source of sources) {
    for (const block of blocksOf(source)) {
      for (const sentence of sentencesOf(block.text)) {
        const w = words(sentence);
        items.push({ where: block.where, page: source.route ?? source.slug, sentence, fp: w.join(" "), set: new Set(w) });
      }
    }
  }
  const groups = new Map();
  const add = (a, b, kind) => {
    const id = [a.fp, b.fp].sort()[0];
    const g = groups.get(id) ?? { fp: id, kind, sample: a.sentence, where: new Set() };
    g.where.add(a.where);
    g.where.add(b.where);
    if (kind === "near") g.kind = g.kind === "exact" ? "exact" : "near";
    groups.set(id, g);
  };
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.where === b.where) continue;
      if (a.fp === b.fp) { add(a, b, "exact"); continue; }
      const small = a.set.size < b.set.size ? a : b, big = small === a ? b : a;
      if (Math.abs(a.set.size - b.set.size) > Math.max(a.set.size, b.set.size) * 0.3) continue;
      let hit = 0;
      for (const w of small.set) if (big.set.has(w)) hit++;
      if (hit / (a.set.size + b.set.size - hit) >= NEAR) add(a, b, "near");
    }
  }
  return [...groups.values()].map((g) => ({ key: key(g.fp), kind: g.kind, sample: g.sample.slice(0, 110), where: [...g.where].sort() }))
    .sort((x, y) => x.key.localeCompare(y.key));
}

const STOP = new Set("a an and are as at be been but by can do does for from has have how if in into is it its jvto may must not of on or our so than that the their them then there these this to up was we what when which who will with you your all any each per via also only more most other such than too very".split(" "));
const TOPIC = Number(process.env.SH_TOPIC ?? 0.22);
const MIN_BLOCK_WORDS = 14;

/** Paragraph-level blocks (one list or table stays one block), across pages. */
function paragraphs(sources) {
  const out = [];
  for (const source of sources) {
    for (const block of blocksOf(source)) {
      for (const part of String(block.text).split(/\n{2,}/)) {
        const w = words(part).filter((x) => !STOP.has(x) && x.length > 2);
        if (w.length >= MIN_BLOCK_WORDS / 2 && words(part).length >= MIN_BLOCK_WORDS) {
          out.push({ where: block.where, page: source.route ?? source.slug, text: part.trim(), w });
        }
      }
    }
  }
  return out;
}

/** Same topic written on two pages, in different words: cosine of tf-idf (words and word pairs). */
export function findTopicOverlaps(sources) {
  const paras = paragraphs(sources);
  const feats = paras.map((p) => {
    const f = new Map();
    p.w.forEach((x, i) => {
      f.set(x, (f.get(x) ?? 0) + 1);
      if (i > 0) f.set(`${p.w[i - 1]}_${x}`, (f.get(`${p.w[i - 1]}_${x}`) ?? 0) + 1);
    });
    return f;
  });
  const df = new Map();
  feats.forEach((f) => f.forEach((_, k) => df.set(k, (df.get(k) ?? 0) + 1)));
  const N = paras.length;
  const vecs = feats.map((f) => {
    const v = new Map();
    let norm = 0;
    f.forEach((tf, k) => {
      const wgt = tf * Math.log(N / df.get(k));
      v.set(k, wgt);
      norm += wgt * wgt;
    });
    return { v, norm: Math.sqrt(norm) || 1 };
  });
  const pairs = [];
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      if (paras[i].page === paras[j].page) continue;
      let dot = 0;
      const [s, b] = vecs[i].v.size < vecs[j].v.size ? [vecs[i], vecs[j]] : [vecs[j], vecs[i]];
      s.v.forEach((x, k) => { const y = b.v.get(k); if (y) dot += x * y; });
      const cos = dot / (vecs[i].norm * vecs[j].norm);
      if (cos >= TOPIC) {
        const pair = [paras[i].where, paras[j].where].sort();
        pairs.push({ key: key(pair.join("|")), kind: "topic", score: Math.round(cos * 100) / 100, sample: paras[i].text.replace(/\s+/g, " ").slice(0, 110), where: pair });
      }
    }
  }
  return pairs.sort((x, y) => y.score - x.score);
}

export function findAllViolations(sources) {
  return [...findSingleHomeViolations(sources), ...findTopicOverlaps(sources)];
}

export function loadSources(family = "travel-guide") {
  const DIR = FAMILIES[family];
  if (!DIR) throw new Error(`unknown family "${family}"; known: ${Object.keys(FAMILIES).join(", ")}`);
  return readdirSync(path.join(root, DIR))
    .filter((n) => n.endsWith(".source.json"))
    .sort()
    .map((n) => resolveRosterTokens(JSON.parse(readFileSync(path.join(root, DIR, n), "utf8")), publishedCrew()))
    .filter((source) => !TEMPLATED.some((re) => re.test(source.route ?? "")));
}

// Roster tokens are filled at render time (crew-review-tokens.mjs), so pages are compared as
// rendered: a token name such as GUIDE_COUNT is not a word two pages share.
let crewCache;
function publishedCrew() {
  crewCache ??= (JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/people-and-crew/people.json"), "utf8")).crew?.roster ?? [])
    .filter((m) => m.public !== false && m.rendered !== false);
  return crewCache;
}

function runFamily(family, argv) {
  const groups = findAllViolations(loadSources(family));
  const file = baselinePath(family);
  if (argv.includes("--write-baseline")) {
    writeFileSync(file, JSON.stringify({ note: "Sentences and topics that still appear in more than one place. Only remove keys; a new key means new duplication.", keys: groups.map((g) => g.key) }, null, 2) + "\n");
    console.log(`[${family}] baseline written: ${groups.length} group(s)`);
    return 0;
  }
  let known = [];
  try { known = JSON.parse(readFileSync(file, "utf8")).keys; } catch { /* no baseline yet */ }
  const fresh = groups.filter((g) => !known.includes(g.key));
  if (argv.includes("--list")) {
    for (const g of groups) console.log(`${known.includes(g.key) ? "  " : "NEW"} [${g.kind}] ${g.key}  ${g.where.join("  |  ")}\n      ${g.sample}`);
  }
  console.log(`[${family}] ${groups.length} group(s) printed in more than one place; ${fresh.length} new since the baseline`);
  return fresh.length ? 1 : 0;
}

// ---- --within-file: the same sentence (exact or near) in two different fields of one source file ----
const WF_GROUPS = {
  destinations: [[`${CORE}/destination-knowledge`, /\.content\.json$/]],
  tours: [["2-product-and-commercial-core/tour-products", /\.product-contract\.json$/]],
  pages: ["home", "why-jvto", "travel-guide", "markets", "policies", "contact", "isic", "tours"].map((d) => [`${CORE}/${d}`, /\.source\.json$/]),
};
// Machine data, metadata and intentionally repeated text (meta/SEO copy restates the page by design).
const WF_SKIP = /^(schema_json|schema_version|source_trace|output_targets|cms|seo|seo_title|seo_description|meta|schemaFacts|@.*|id|slug|route|canonical.*|.*url|.*image.*|.*Url|hero_meta_override|gallery|.*_ref|.*Ref|src)$/i;

function* wfFiles(dir, pattern) {
  let names;
  try { names = readdirSync(path.join(root, dir)); } catch { return; }
  for (const n of names) {
    const rel = path.join(dir, n);
    if (statSync(path.join(root, rel)).isDirectory()) yield* wfFiles(rel, pattern);
    else if (pattern.test(n)) yield rel;
  }
}

function* wfLeaves(node, p = []) {
  if (typeof node === "string") yield { path: p.join("."), text: node };
  else if (Array.isArray(node)) for (let i = 0; i < node.length; i++) yield* wfLeaves(node[i], [...p.slice(0, -1), `${p.at(-1) ?? ""}[${i}]`]);
  else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) if (!WF_SKIP.test(k)) yield* wfLeaves(v, [...p, k]);
  }
}

const wfClean = (s) => s.replace(/<[^>]+>/g, " ").replace(/[*_`#>]+/g, " ").replace(/\s+/g, " ").trim();
const wfProse = (s) => s.split(" ").length >= 7 && !/\.(json|webp|jpe?g|png|md)|\/uploads\/|^https?:/i.test(s);
const wfSentences = (s) => wfClean(s).split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter((x) => x.length >= 45 && wfProse(x));
const wfWords = (s) => new Set(s.toLowerCase().match(/[a-z0-9]{4,}/g) ?? []);

/** Pairs of fields in one parsed file that hold the same sentence (jaccard >= min). */
export function withinFilePairs(json, min = 0.7) {
  const items = [];
  for (const { path: fieldPath, text } of wfLeaves(json)) {
    for (const s of wfSentences(text)) {
      const w = wfWords(s);
      if (w.size >= 8) items.push({ path: fieldPath, s, w });
    }
  }
  const out = [];
  const seen = new Set();
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.path === b.path) continue; // same field: not cross-field duplication
      let inter = 0;
      for (const w of a.w) if (b.w.has(w)) inter++;
      const jac = inter / (a.w.size + b.w.size - inter);
      if (jac < min) continue;
      const k = `${a.path}|${b.path}`;
      if (seen.has(k)) continue; // one report per field pair
      seen.add(k);
      out.push({ jac: Number(jac.toFixed(2)), a: { path: a.path, s: a.s }, b: { path: b.path, s: b.s } });
    }
  }
  return out.sort((x, y) => y.jac - x.jac);
}

function runWithinFile(argv) {
  const opt = (n, d) => (argv.find((a) => a.startsWith(`--${n}=`)) ?? "").split("=")[1] ?? d;
  const min = Number(opt("min", "0.7"));
  const group = opt("group", "all");
  const only = opt("file", "");
  const groups = group === "all" ? Object.keys(WF_GROUPS) : [group];
  if (groups.some((g) => !WF_GROUPS[g])) {
    console.error(`unknown --group. one of: all, ${Object.keys(WF_GROUPS).join(", ")}`);
    return 2;
  }
  const report = [];
  let scanned = 0;
  for (const g of groups) {
    for (const [dir, pattern] of WF_GROUPS[g]) {
      for (const rel0 of wfFiles(dir, pattern)) {
        const rel = rel0.replace(/\\/g, "/");
        if (only && !rel.includes(only)) continue;
        scanned++;
        let json;
        try { json = JSON.parse(readFileSync(path.join(root, rel), "utf8")); } catch { continue; }
        const pairs = withinFilePairs(json, min);
        if (pairs.length) report.push({ group: g, file: rel, pairs });
      }
    }
  }
  if (argv.includes("--json")) {
    console.log(JSON.stringify({ scanned, minJaccard: min, files: report }, null, 2));
  } else {
    for (const r of report) {
      console.log(`
[${r.group}] ${r.file}  (${r.pairs.length} field pair${r.pairs.length > 1 ? "s" : ""})`);
      for (const p of r.pairs.slice(0, 6)) console.log(`  ${p.jac}  ${p.a.path}
        ${p.a.s.slice(0, 90)}
        ${p.b.path}
        ${p.b.s.slice(0, 90)}`);
      if (r.pairs.length > 6) console.log(`  ... +${r.pairs.length - 6} more`);
    }
    const total = report.reduce((n, r) => n + r.pairs.length, 0);
    console.log(`
${report.length}/${scanned} files with the same sentence in two fields (jaccard >= ${min}); ${total} field pairs. Advisory.`);
  }
  return argv.includes("--fail-on-found") && report.length ? 1 : 0;
}

// ---- --cross-family: the same sentence on a destination pillar and a travel-guide page ----
// Master plan Wave 2 (G6, query ownership): each family is checked against itself above; this compares
// the pillar answer blocks with the guides, where one sub-question most easily gets two homes. A block whose
// `queryOwner` is another page summarises that page and links it; the duplicate is still reported, because
// a summary should not copy the owner's sentences. Baseline may only shrink.
const PILLAR_DIR = `${CORE}/destination-knowledge`;
export function loadPillarSources() {
  return readdirSync(path.join(root, PILLAR_DIR))
    .filter((n) => n.endsWith(".content.json"))
    .sort()
    .map((n) => {
      const d = JSON.parse(readFileSync(path.join(root, PILLAR_DIR, n), "utf8"));
      const route = `/destinations/${n.slice(0, -".content.json".length)}`;
      const sections = (d.answerBlocks ?? []).map((b) => ({ id: b.id, body_md: [b.answer, b.body_md].filter(Boolean).join("\n\n") }));
      return { route, content: { payload: { sections } } };
    });
}

export function findCrossFamilyViolations(guides, pillars) {
  const family = (where) => (where.startsWith("/destinations/") ? "destinations" : "travel-guide");
  return findSingleHomeViolations([...guides, ...pillars]).filter((g) => new Set(g.where.map(family)).size > 1);
}

function runCrossFamily(argv) {
  const groups = findCrossFamilyViolations(loadSources("travel-guide"), loadPillarSources());
  const file = path.join(root, "scripts/test/single-home-baseline.cross-family.json");
  if (argv.includes("--write-baseline")) {
    writeFileSync(file, JSON.stringify({ note: "Sentences printed on both a destination pillar and a travel-guide page. Only remove keys; a new key means new duplication.", keys: groups.map((g) => g.key) }, null, 2) + "\n");
    console.log(`[cross-family] baseline written: ${groups.length} group(s)`);
    return 0;
  }
  let known = [];
  try { known = JSON.parse(readFileSync(file, "utf8")).keys; } catch { /* no baseline yet */ }
  const fresh = groups.filter((g) => !known.includes(g.key));
  if (argv.includes("--list")) {
    for (const g of groups) console.log(`${known.includes(g.key) ? "  " : "NEW"} [${g.kind}] ${g.key}  ${g.where.join("  |  ")}\n      ${g.sample}`);
  }
  console.log(`[cross-family] ${groups.length} group(s) on both a pillar and a guide; ${fresh.length} new since the baseline`);
  return fresh.length ? 1 : 0;
}

function main(argv) {
  if (argv.includes("--within-file")) return runWithinFile(argv);
  if (argv.includes("--cross-family")) return runCrossFamily(argv);
  const arg = argv.find((a) => a.startsWith("--family="));
  const family = arg ? arg.slice("--family=".length) : "travel-guide";
  const families = family === "all" ? Object.keys(FAMILIES) : [family];
  let code = 0;
  for (const f of families) code = Math.max(code, runFamily(f, argv));
  return code;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
