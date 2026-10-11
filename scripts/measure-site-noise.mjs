// Measures repetition on the LIVE site: how much of what a visitor reads is the same sentence again.
//
//   node scripts/measure-site-noise.mjs [--base=https://javavolcano-touroperator.com] [--out=<json>]
//
// For every published route it extracts the visible text and reports
//   - inPage:  sentences (40+ chars) that appear 2+ times on the same page
//   - boiler:  sentences that appear on 10+ different pages (site-wide boilerplate)
//   - claims:  how often the headline claims are repeated per page
// Read-only: it only fetches pages. Output is evidence for a content budget, not a verdict.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const BASE = (args.base ?? "https://javavolcano-touroperator.com").replace(/[/]+$/, "");

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function mainText(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ");
  const inMain = /<main[\s\S]*?<\/main>/.exec(body);
  const region = inMain ? inMain[0] : body;
  // break at block boundaries so sentences do not glue across elements
  return decode(region.replace(/<\/(?:p|div|li|h[1-6]|section|article|tr|td|blockquote)>/g, ". ").replace(/<[^>]+>/g, " ")).replace(/[ \t\r\n]+/g, " ");
}
const sentences = (text) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 40 && /\s/.test(s));

// Two different sentences that say nearly the same thing (3-word shingles, Jaccard >= 0.5).
function nearDuplicates(list) {
  const grams = list.map((s) => {
    const w = s.split(" ");
    const g = new Set();
    for (let i = 0; i + 3 <= w.length; i += 1) g.add(w.slice(i, i + 3).join(" "));
    return g;
  });
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      if (list[i] === list[j] || grams[i].size < 6 || grams[j].size < 6) continue;
      let hit = 0;
      for (const g of grams[i]) if (grams[j].has(g)) hit += 1;
      if (hit / (grams[i].size + grams[j].size - hit) >= 0.5) out.push(`${list[i].slice(0, 70)} || ${list[j].slice(0, 70)}`);
    }
  }
  return out;
}

const index = JSON.parse(readFileSync(path.join(root, "5-experience-engine/manifests/route-output-index.json"), "utf8")).routes;
const routes = index
  .map((r) => r.route)
  .filter((r) => !/^[/]why-jvto[/](?:reviews|our-team)[/]./.test(r));
for (const slug of ["ijen-crater", "mount-bromo", "papuma-beach", "tumpak-sewu-waterfall", "madakaripura-waterfall"]) routes.push(`/destinations/${slug}`);

const CLAIMS = { "tourist police": /tourist police/g, private: /\bprivate\b/g, "all-inclusive": /all[- ]inclusive/g, licensed: /\blicen[sc]ed\b/g, "NIB": /\bNIB\b/g };
const pages = [];
const pageCount = new Map();
for (const route of routes) {
  const res = await fetch(BASE + route, { headers: { "user-agent": "jvto-noise/1" } });
  if (!res.ok) continue;
  const text = mainText(await res.text());
  const all = sentences(text).map(norm);
  const near = nearDuplicates(all);
  const seen = new Map();
  for (const s of all) seen.set(s, (seen.get(s) ?? 0) + 1);
  for (const s of seen.keys()) pageCount.set(s, (pageCount.get(s) ?? 0) + 1);
  const repeats = [...seen.entries()].filter(([, n]) => n > 1);
  const claims = {};
  for (const [k, re] of Object.entries(CLAIMS)) claims[k] = (text.match(re) ?? []).length;
  pages.push({
    route,
    words: text.split(" ").length,
    sentences: all.length,
    sentenceList: [...seen.keys()],
    nearDuplicatePairs: near.length,
    nearSample: near.slice(0, 2),
    repeatedInPage: repeats.length,
    repeatedWords: repeats.reduce((n, [s, c]) => n + s.split(" ").length * (c - 1), 0),
    sample: repeats.slice(0, 2).map(([s, c]) => `${c}x ${s.slice(0, 90)}`),
    claims,
  });
}
const boiler = [...pageCount.entries()].filter(([, n]) => n >= 10).sort((a, b) => b[1] - a[1]);
const boilerSet = new Set(boiler.map(([s]) => s));
for (const p of pages) p.boilerWords = p.sentenceList.filter((x) => boilerSet.has(x)).reduce((n, x) => n + x.split(" ").length, 0);
// second pass over counts only (no refetch): attribute boilerplate share using stored sentence sets
const totalWords = pages.reduce((n, p) => n + p.words, 0);
const repWords = pages.reduce((n, p) => n + p.repeatedWords, 0);
console.log(`pages measured: ${pages.length}; words: ${totalWords}`);
console.log(`words that are a same-page repeat: ${repWords} (${((100 * repWords) / totalWords).toFixed(1)}%)`);
console.log(`site-wide boilerplate sentences (on 10+ pages): ${boiler.length}`);
for (const [s, n] of boiler.slice(0, 8)) console.log(`  ${n} pages: ${s.slice(0, 110)}`);
console.log("worst pages by repeated words:");
for (const p of [...pages].sort((a, b) => b.repeatedWords - a.repeatedWords).slice(0, 10)) {
  console.log(`  ${p.repeatedWords}w repeat of ${p.words}w  ${p.route}  claims=${JSON.stringify(p.claims)}`);
  for (const s of p.sample) console.log(`      ${s}`);
}
const avg = (k) => (pages.reduce((n, p) => n + p.claims[k], 0) / pages.length).toFixed(1);
const boilWords = pages.reduce((n, p) => n + p.boilerWords, 0);
console.log(`words in sentences that appear on 10+ pages: ${boilWords} (${((100 * boilWords) / totalWords).toFixed(1)}%)`);
console.log(`near-duplicate sentence pairs within pages: ${pages.reduce((n, p) => n + p.nearDuplicatePairs, 0)}`);
const byType = {};
for (const p of pages) { const k = p.route.split("/")[1] || "home"; (byType[k] ??= []).push(p); }
console.log("by section: pages, avg words, avg boilerplate %, near-dup pairs");
for (const [k, v] of Object.entries(byType)) console.log(`  ${k}: ${v.length}p, ${Math.round(v.reduce((n, p) => n + p.words, 0) / v.length)}w, ${(100 * v.reduce((n, p) => n + p.boilerWords, 0) / v.reduce((n, p) => n + p.words, 0)).toFixed(0)}%, ${v.reduce((n, p) => n + p.nearDuplicatePairs, 0)}`);
const nd = [...pages].sort((a, b) => b.nearDuplicatePairs - a.nearDuplicatePairs).slice(0, 4);
for (const p of nd) { console.log(`  near-dup ${p.nearDuplicatePairs}  ${p.route}`); for (const x of p.nearSample) console.log(`      ${x}`); }
console.log("claim mentions per page (average):", Object.keys(CLAIMS).map((k) => `${k}=${avg(k)}`).join(" "));
if (args.out) writeFileSync(args.out, JSON.stringify({ pages: pages.map(({ sentenceList, ...rest }) => rest), boiler: boiler.slice(0, 50) }, null, 2));
