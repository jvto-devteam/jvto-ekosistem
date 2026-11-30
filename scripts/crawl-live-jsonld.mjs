#!/usr/bin/env node
/**
 * crawl-live-jsonld: measure what structured data every live page serves.
 *
 *   node scripts/crawl-live-jsonld.mjs --out=state/crawl/before.json [--base=https://...] [--only=/,/contact]
 *   node scripts/crawl-live-jsonld.mjs --compare=before.json,after.json
 *   node scripts/crawl-live-jsonld.mjs --strict             (exit 1 on any dangling @id, vocabulary violation or non-200)
 *
 * One row per route in route-output-index.json (plus /entity and the destination detail pages): node types, bytes, which watched properties
 * the page-level and Organization nodes carry, and every @id referenced but defined nowhere on that page.
 * It is the before/after instrument for schema work: a property is "added" only when this matrix says so.
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { checkGraphVocab } from "./lib/schema-vocab.mjs";

const ROOT = process.cwd();
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const BASE = (arg("base") ?? "https://javavolcano-touroperator.com").replace(/[/]+$/, "");

const WATCHED = [
  "about", "mentions", "hasPart", "isPartOf", "author", "reviewedBy", "publisher", "datePublished", "dateModified",
  "lastReviewed", "inLanguage", "speakable", "citation", "primaryImageOfPage", "breadcrumb", "mainEntity", "subjectOf",
  "hasCredential", "knowsAbout", "areaServed", "sameAs", "contactPoint", "openingHoursSpecification", "availableLanguage",
  "logo", "image", "award", "memberOf", "identifier", "aggregateRating", "offers", "geo",
];
const PAGE_TYPES = new Set(["WebPage", "CollectionPage", "ProfilePage", "AboutPage", "ContactPage", "Article", "BlogPosting", "MedicalWebPage", "FAQPage"]);
const ORG_TYPES = new Set(["Organization", "TravelAgency", "LocalBusiness"]);

const typesOf = (node) => [].concat(node?.["@type"] ?? []);

function extractBlocks(html) {
  const blocks = [];
  let at = 0;
  for (;;) {
    const open = html.indexOf("<script", at);
    if (open < 0) break;
    const tagEnd = html.indexOf(">", open);
    const close = html.indexOf("</script>", tagEnd);
    if (tagEnd < 0 || close < 0) break;
    if (html.slice(open, tagEnd).includes("application/ld+json")) {
      try {
        blocks.push(JSON.parse(html.slice(tagEnd + 1, close)));
      } catch {
        blocks.push({ __parseError: true });
      }
    }
    at = close + 9;
  }
  return blocks;
}

function flatten(blocks) {
  const nodes = [];
  for (const block of blocks) {
    if (Array.isArray(block?.["@graph"])) nodes.push(...block["@graph"]);
    else if (block && !block.__parseError) nodes.push(block);
  }
  return nodes;
}

function danglingIds(nodes) {
  const defined = new Set();
  const referenced = new Set();
  const walk = (value, top) => {
    if (Array.isArray(value)) return value.forEach((v) => walk(v, false));
    if (!value || typeof value !== "object") return;
    const keys = Object.keys(value);
    const id = value["@id"];
    const isRef = typeof id === "string" && keys.every((k) => k === "@id" || k === "@type");
    if (isRef) referenced.add(id);
    else if (typeof id === "string") defined.add(id);
    for (const key of keys) if (key !== "@id" && key !== "@type") walk(value[key], false);
  };
  nodes.forEach((n) => walk(n, true));
  return [...referenced].filter((id) => !defined.has(id)).sort();
}

function measure(html) {
  const nodes = flatten(extractBlocks(html));
  const present = (predicate) => {
    const set = new Set();
    for (const node of nodes) if (typesOf(node).some(predicate)) for (const key of WATCHED) if (node[key] !== undefined && node[key] !== null) set.add(key);
    return [...set].sort();
  };
  return {
    nodes: nodes.length,
    bytes: Buffer.byteLength(JSON.stringify(nodes)),
    types: [...new Set(nodes.flatMap(typesOf))].sort(),
    pageProps: present((t) => PAGE_TYPES.has(t)),
    orgProps: present((t) => ORG_TYPES.has(t)),
    dangling: danglingIds(nodes),
    // schema.org vocabulary: a property no type of its node defines (see scripts/lib/schema-vocab.mjs)
    vocab: [...new Set(checkGraphVocab(nodes).map((v) => `${v.type}.${v.property ?? ""}`))].sort(),
  };
}

async function crawl() {
  const index = JSON.parse(await readFile(path.join(ROOT, "5-experience-engine/manifests/route-output-index.json"), "utf8"));
  // The five destination detail pages are in the route index since 2026-11-30 (schema only); named here as well,
  // from their source directory, so the crawl covers them even if the index drops one (the Set dedupes).
  const destinationDir = path.join(ROOT, "1-knowledge-and-evidence-core/destination-knowledge");
  const destinations = (await readdir(destinationDir)).filter((f) => f.endsWith(".content.json")).map((f) => `/destinations/${f.slice(0, -".content.json".length)}`);
  let routes = [...new Set([...index.routes.map((r) => r.route), "/entity", ...destinations])];
  const only = arg("only");
  if (only) routes = routes.filter((r) => only.split(",").includes(r));
  const pages = {};
  let cursor = 0;
  async function worker() {
    while (cursor < routes.length) {
      const route = routes[cursor++];
      try {
        const res = await fetch(BASE + route, { redirect: "follow", signal: AbortSignal.timeout(30000) });
        const html = await res.text();
        pages[route] = { status: res.status, ...measure(html) };
      } catch (error) {
        pages[route] = { status: 0, error: String(error.message ?? error) };
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  const result = { fetchedAt: new Date().toISOString(), base: BASE, pages: Object.fromEntries(Object.entries(pages).sort()) };
  const out = arg("out");
  if (out) {
    await mkdir(path.dirname(path.resolve(out)), { recursive: true });
    await writeFile(out, `${JSON.stringify(result, null, 1)}\n`, "utf8");
  }
  summarise(result);
  // --strict: a live page with a dangling @id, a schema.org vocabulary violation or a non-200 status fails the run.
  if (process.argv.includes("--strict")) {
    const bad = Object.entries(result.pages).filter(([, p]) => p.status !== 200 || p.dangling?.length || p.vocab?.length);
    for (const [route, p] of bad) console.log(`STRICT ${route}: status ${p.status}${p.dangling?.length ? ` dangling ${p.dangling.join(",")}` : ""}${p.vocab?.length ? ` vocab ${p.vocab.join(",")}` : ""}`);
    if (bad.length) process.exitCode = 1;
  }
  return result;
}

function summarise(result) {
  const rows = Object.entries(result.pages);
  const count = (key) => rows.filter(([, p]) => (p.pageProps ?? []).includes(key)).length;
  console.log(`pages ${rows.length}; non-200 ${rows.filter(([, p]) => p.status !== 200).length}; dangling-ids ${rows.reduce((n, [, p]) => n + (p.dangling?.length ?? 0), 0)}`);
  console.log(`bytes total ${rows.reduce((n, [, p]) => n + (p.bytes ?? 0), 0)}`);
  const vocab = new Map();
  for (const [, p] of rows) for (const key of p.vocab ?? []) vocab.set(key, (vocab.get(key) ?? 0) + 1);
  console.log(`schema.org vocabulary violations: ${vocab.size} kinds on ${rows.filter(([, p]) => p.vocab?.length).length} pages${vocab.size ? ` -> ${[...vocab].map(([k, n]) => `${k} x${n}`).join(", ")}` : ""}`);
  for (const key of ["dateModified", "inLanguage", "publisher", "speakable", "about", "mentions"]) console.log(`page nodes with ${key}: ${count(key)}`);
}

async function compare(files) {
  const [a, b] = await Promise.all(files.map(async (f) => JSON.parse(await readFile(f, "utf8"))));
  const routes = [...new Set([...Object.keys(a.pages), ...Object.keys(b.pages)])].sort();
  let changed = 0;
  for (const route of routes) {
    const x = a.pages[route];
    const y = b.pages[route];
    if (!x || !y) {
      console.log(`${route}: ${x ? "removed" : "new"}`);
      continue;
    }
    const added = [...(y.pageProps ?? []), ...(y.orgProps ?? [])].filter((p) => ![...(x.pageProps ?? []), ...(x.orgProps ?? [])].includes(p));
    const dangle = (y.dangling?.length ?? 0) - (x.dangling?.length ?? 0);
    const vocabNow = (y.vocab ?? []).filter((k) => !(x.vocab ?? []).includes(k));
    const vocabFixed = (x.vocab ?? []).filter((k) => !(y.vocab ?? []).includes(k));
    const bytes = (y.bytes ?? 0) - (x.bytes ?? 0);
    if (added.length || dangle || vocabNow.length || vocabFixed.length || Math.abs(bytes) > 50) {
      changed += 1;
      console.log(`${route}: +props [${added.join(",")}] dangling ${dangle >= 0 ? "+" : ""}${dangle} bytes ${bytes >= 0 ? "+" : ""}${bytes}${vocabFixed.length ? ` vocab fixed [${vocabFixed.join(",")}]` : ""}${vocabNow.length ? ` vocab NEW [${vocabNow.join(",")}]` : ""}`);
    }
  }
  console.log(`routes changed: ${changed} of ${routes.length}`);
}

const compareArg = arg("compare");
if (compareArg) await compare(compareArg.split(","));
else await crawl();
