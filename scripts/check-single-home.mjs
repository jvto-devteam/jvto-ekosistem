// One fact, one home. Reads every /travel-guide source and finds sentences printed on more than one
// page (or twice on one page): the cause of the pile-up, because nothing compared pages with each
// other while they were being written. Exact and near-identical sentences are both reported.
//
//   node scripts/check-single-home.mjs                    list every group, exit 1 if one is NEW
//   node scripts/check-single-home.mjs --write-baseline   record today's groups (it may only shrink)
//
// answerFirst / meta text is excluded on purpose: a page may restate its own answer.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = "1-knowledge-and-evidence-core/travel-guide";
export const BASELINE_PATH = path.join(root, "scripts/test/single-home-baseline.json");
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
  const page = source.slug;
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
  return blocks;
}

const key = (fp) => createHash("sha1").update(fp).digest("hex").slice(0, 10);

/** Groups of sentences that appear in two or more places. */
export function findSingleHomeViolations(sources) {
  const items = [];
  for (const source of sources) {
    for (const block of blocksOf(source)) {
      for (const sentence of sentencesOf(block.text)) {
        const w = words(sentence);
        items.push({ where: block.where, page: source.slug, sentence, fp: w.join(" "), set: new Set(w) });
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
          out.push({ where: block.where, page: source.slug, text: part.trim(), w });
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

export function loadSources() {
  return readdirSync(path.join(root, DIR))
    .filter((n) => n.endsWith(".source.json"))
    .sort()
    .map((n) => JSON.parse(readFileSync(path.join(root, DIR, n), "utf8")));
}

function main(argv) {
  const groups = findAllViolations(loadSources());
  if (argv.includes("--write-baseline")) {
    writeFileSync(BASELINE_PATH, JSON.stringify({ note: "Sentences that still appear in more than one place. Only remove keys; a new key means new duplication.", keys: groups.map((g) => g.key) }, null, 2) + "\n");
    console.log(`baseline written: ${groups.length} group(s)`);
    return 0;
  }
  let known = [];
  try { known = JSON.parse(readFileSync(BASELINE_PATH, "utf8")).keys; } catch { /* no baseline yet */ }
  const fresh = groups.filter((g) => !known.includes(g.key));
  for (const g of groups) console.log(`${known.includes(g.key) ? "  " : "NEW"} [${g.kind}] ${g.key}  ${g.where.join("  |  ")}\n      ${g.sample}`);
  console.log(`\n${groups.length} group(s) printed in more than one place; ${fresh.length} new since the baseline`);
  return fresh.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
