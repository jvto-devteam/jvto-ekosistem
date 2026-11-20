#!/usr/bin/env node
// Fact-retrievability benchmark (brief v1.3 section 15, local and deterministic).
// Each question points at ONE fact in a source file. The script reads the fact from the source, then
// checks that a reader or an AI crawler can pick it up: in the visible text of the page that owns the
// answer, in that page's JSON-LD, and in /llms.txt. It never calls an AI assistant.
//
//   node scripts/ai-benchmark.mjs                  production
//   node scripts/ai-benchmark.mjs --base-url=http://127.0.0.1:3000 --out=state/qa/x.json
//
// Exit 0 = every critical fact is on its page and the page score is >= 90% · 1 = below that ·
// 2 = could not measure (a question whose fact is no longer in its source, or a page that did not load).
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? fallback;
const base = arg("base-url", "https://javavolcano-touroperator.com");
const out = arg("out", "");
const { questions } = JSON.parse(readFileSync(path.join(root, "scripts/ai-benchmark.questions.json"), "utf8"));

const norm = (s) => String(s).toLowerCase().replace(/&amp;/g, "&").replace(/[‘’]/g, "'").replace(/\s+/g, " ");
const digits = (s) => String(s).replace(/\D/g, "");
const has = (hay, fact) => {
  const n = norm(fact);
  if (hay.text.includes(n)) return true;
  const d = digits(fact); // phone numbers and registration numbers are printed with different separators
  return d.length >= 8 && d.length >= String(fact).replace(/\s/g, "").length - 4 && hay.digits.includes(d);
};
const mk = (text) => ({ text: norm(text), digits: digits(text) });
// The page's own content only: <main> when present, never <head> (a <title> is not page text) and never the
// site header, footer or menus (they print the legal name and menu names on every page).
const ownContent = (html) => {
  const main = html.match(/<main\b[\s\S]*<\/main>/i);
  const body = main ? main[0] : (html.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? html).replace(/<header\b[\s\S]*?<\/header>/gi, " ").replace(/<footer\b[\s\S]*?<\/footer>/gi, " ");
  return body.replace(/<nav\b[\s\S]*?<\/nav>/gi, " ");
};
const visible = (html) => ownContent(html).replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ");
const jsonLd = (html) => [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(" ").replace(/\\u0026/g, "&").replace(/\\"/g, '"');

async function get(url) {
  const res = await fetch(url, { headers: { "user-agent": "jvto-fact-benchmark/1.0" } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

const stale = [];
const resolved = questions.map((q) => {
  const file = path.join(root, q.source);
  const raw = readFileSync(file, "utf8");
  let fact = q.needle;
  if (q.path) fact = q.path.split(".").reduce((v, key) => (v == null ? v : v[key]), JSON.parse(raw));
  if (typeof fact !== "string" && typeof fact !== "number") stale.push(`${q.id}: ${q.source} has no value at ${q.path}`);
  else if (q.needle && !mk(raw).text.includes(norm(q.needle))) stale.push(`${q.id}: "${q.needle}" is no longer in ${q.source}`);
  return { ...q, fact: String(fact ?? "") };
});
if (stale.length) {
  console.error(`COULD NOT MEASURE: ${stale.length} question(s) point at a fact that is not in its source\n  ${stale.join("\n  ")}`);
  process.exit(2);
}

const pages = new Map();
let llms;
try {
  llms = mk(await get(`${base}/llms.txt`));
  for (const route of new Set(resolved.map((q) => q.route))) {
    const html = await get(base + route);
    pages.set(route, { page: mk(visible(html)), ld: mk(jsonLd(html)) });
  }
} catch (error) {
  console.error(`COULD NOT MEASURE: ${error.message}`);
  process.exit(2);
}

const rows = resolved.map((q) => {
  const p = pages.get(q.route);
  return { id: q.id, category: q.category, critical: Boolean(q.critical), question: q.question, route: q.route, fact: q.fact, onPage: has(p.page, q.fact), inJsonLd: has(p.ld, q.fact), inLlmsTxt: has(llms, q.fact) };
});
const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);
const byCategory = {};
for (const r of rows) {
  const c = (byCategory[r.category] ??= { questions: 0, onPage: 0, inJsonLd: 0, inLlmsTxt: 0 });
  c.questions += 1; c.onPage += r.onPage; c.inJsonLd += r.inJsonLd; c.inLlmsTxt += r.inLlmsTxt;
}
const summary = {
  measuredAt: new Date().toISOString(), base, questions: rows.length,
  onPagePct: pct(rows.filter((r) => r.onPage).length, rows.length),
  inJsonLdPct: pct(rows.filter((r) => r.inJsonLd).length, rows.length),
  inLlmsTxtPct: pct(rows.filter((r) => r.inLlmsTxt).length, rows.length),
  criticalMissingOnPage: rows.filter((r) => r.critical && !r.onPage).map((r) => r.id),
  byCategory,
};
if (out) writeFileSync(path.join(root, out), JSON.stringify({ summary, rows }, null, 1) + "\n");
console.log(JSON.stringify(summary, null, 1));
for (const r of rows.filter((x) => !x.onPage)) console.log(`NOT ON PAGE  ${r.id}  ${r.route}  "${r.fact}"`);
process.exit(summary.onPagePct >= 90 && summary.criticalMissingOnPage.length === 0 ? 0 : 1);
