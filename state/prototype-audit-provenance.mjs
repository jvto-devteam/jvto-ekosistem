#!/usr/bin/env node
// Provenance audit: is the long text a visitor reads on the live site authored in jvto-ekosistem, or only in
// jvto-web code? Complements audit-ecosystem-visible-content (ekosistem text that nothing renders) in the other
// direction. A block counts as web-authored when its first 45 normalised characters occur in no string of the
// ekosistem JSON. New web-authored blocks fail the run; blocks already accepted live in the allowlist.
//
//   node scripts/audit-provenance.mjs                       # check against the allowlist
//   node scripts/audit-provenance.mjs --write-baseline      # (re)write the allowlist from today's live site
//   node scripts/audit-provenance.mjs --prefix=/tours --root=/d/jvto-ekosistem
//
// Exit 0 = no new web-authored block · 1 = new web-authored block(s) · 2 = could not measure.
// Needs a local jvto-ekosistem checkout (JVTO_EKOSISTEM_CONTENT_ROOT, default ../jvto-ekosistem). It is an operator
// gate like verify:live, not a CI job: ci.yml has no ekosistem checkout.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { leafBlocks } from "./lib/render-quality-checks.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) ?? "").split("=").slice(1).join("=") || d;
const BASE = arg("base-url", "https://javavolcano-touroperator.com").replace(/\/$/, "");
const ROOT = path.resolve(arg("root", process.env.JVTO_EKOSISTEM_CONTENT_ROOT || path.resolve(process.cwd(), "..", "jvto-ekosistem")));
const MIN = Number(arg("min", "60"));
const PREFIX = arg("prefix", "").split(",").filter(Boolean);
const ALLOW_PATH = arg("allowlist", path.join(HERE, "render-quality.provenance-allow.json"));
const WRITE = process.argv.includes("--write-baseline");
const KEY_LEN = 45;
const DIRS = ["1-knowledge-and-evidence-core", "2-product-and-commercial-core", "3-booking-and-journey-core", "4-operations-core", "5-experience-engine"];
const SKIP_DIR = new Set(["node_modules", ".git", "archive", "tina"]);
// Verbatim guest quotes: same exception as UNSCORED in validate-geo-ci.mjs.
const SKIP_ROUTE = [/^\/why-jvto\/reviews\//, /^\/why-jvto\/our-team\/[^/]+$/];

// Letters, digits and apostrophes only: markdown, quotes, bullets and punctuation differ between source and page.
export const norm = (s) =>
  String(s)
    .replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

function buildCorpus() {
  const parts = [];
  const leaves = (v) => {
    if (typeof v === "string") { if (v.length >= 20) parts.push(norm(v)); }
    else if (Array.isArray(v)) v.forEach(leaves);
    else if (v && typeof v === "object") Object.values(v).forEach(leaves);
  };
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (SKIP_DIR.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".json")) { try { leaves(JSON.parse(fs.readFileSync(p, "utf8"))); } catch { /* unparsable file is not corpus */ } }
    }
  };
  for (const d of DIRS) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));
  return parts.join(" | ");
}

async function main() {
  if (!fs.existsSync(path.join(ROOT, DIRS[0]))) { console.error(`cannot measure: no ekosistem checkout at ${ROOT}`); return 2; }
  const corpus = buildCorpus();
  if (corpus.length < 1_000_000) { console.error(`cannot measure: corpus is only ${corpus.length} chars`); return 2; }

  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  let routes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => !SKIP_ROUTE.some((r) => r.test(p)));
  if (PREFIX.length) routes = routes.filter((p) => PREFIX.some((x) => p === x || p.startsWith(x.endsWith("/") ? x : x + "/") || p.startsWith(x)));
  if (!routes.length) { console.error("cannot measure: zero routes selected"); return 2; }

  const found = new Map(); // key -> { sample, routes:Set }
  let blocks = 0;
  for (const r of routes) {
    const res = await fetch(BASE + r);
    if (!res.ok) { console.error(`cannot measure: ${r} answered ${res.status}`); return 2; }
    for (const b of new Set(leafBlocks(await res.text(), { min: MIN }))) {
      blocks++;
      const key = norm(b).slice(0, KEY_LEN);
      if (corpus.includes(key)) continue;
      const e = found.get(key) ?? { sample: b.slice(0, 110), routes: new Set() };
      e.routes.add(r);
      found.set(key, e);
    }
  }

  const allow = fs.existsSync(ALLOW_PATH) ? JSON.parse(fs.readFileSync(ALLOW_PATH, "utf8")).blocks ?? [] : [];
  const allowKeys = new Set(allow.map((a) => a.key));
  const fresh = [...found].filter(([k]) => !allowKeys.has(k));
  const stale = allow.filter((a) => !found.has(a.key));

  console.log(`provenance  base=${BASE}  routes=${routes.length}  blocks>=${MIN}chars=${blocks}  web-authored=${found.size} distinct  allowlisted=${found.size - fresh.length}  NEW=${fresh.length}`);
  if (WRITE) {
    const keep = new Map(allow.map((a) => [a.key, a]));
    const out = [...found].map(([k, v]) => keep.get(k) ?? { key: k, sample: v.sample, reason: "TODO owner: keep as site chrome, move to ekosistem, or delete" });
    fs.writeFileSync(ALLOW_PATH, JSON.stringify({ _comment: "Web-authored long text accepted on the live site. Add nothing without a reason; prefer moving the text to jvto-ekosistem.", blocks: out }, null, 2) + "\n");
    console.log(`wrote ${out.length} entries to ${path.relative(process.cwd(), ALLOW_PATH)}`);
    return 0;
  }
  for (const [k, v] of fresh) console.log(`  NEW  x${v.routes.size} routes  ${v.sample}   e.g. ${[...v.routes][0]}`);
  for (const a of stale) console.log(`  (allowlist entry no longer on the site, can be removed)  ${a.sample}`);
  return fresh.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then((c) => process.exit(c), (e) => { console.error(e); process.exit(2); });
}
