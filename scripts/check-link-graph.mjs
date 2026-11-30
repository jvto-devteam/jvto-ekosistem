// Link graph of the three page families (master plan Wave 2, R §8.3). Data side: reads the rendered
// website/schema outputs and the product contracts, so run it after `npm run render:web-content`.
//   1. every PDP names a pillar route for each of its destinationModules that has a pillar
//   2. every pillar's #tours-including lists exactly the active tours whose destinationModules hold its module
//   3. every guide has an edge to a destination (body link, related, notHere or applicableTours);
//      guides without one are listed in a shrink-only baseline until Wave 3 adds them
//   4. no link points to an inactive product or to a route that does not exist
//   6. no generic anchor text ("learn more", "click here", "here", "read more")
//   7. no orphan: every route of the three families has an inbound edge from another page
// Rule 5 (/id/ -> EN fallback label) is a DOM rule and lives in jvto-web.
//
//   node scripts/check-link-graph.mjs [--list] [--write-baseline]
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toursForModule } from "./lib/build-destination-schema.mjs";

const ROOT_DEFAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASELINE = "scripts/test/link-graph-baseline.json";
const FAMILY = /^\/(destinations(\/|$)|travel-guide(\/|$)|tours(\/|$))/;
const GENERIC = /^(learn more|click here|here|read more|more|this page|this link)$/i;
const MODULE_PILLAR = {
  "dest:bromo": "/destinations/mount-bromo",
  "dest:ijen": "/destinations/ijen-crater",
  "dest:tumpak-sewu": "/destinations/tumpak-sewu-waterfall",
  "dest:madakaripura": "/destinations/madakaripura-waterfall",
  "dest:papuma": "/destinations/papuma-beach",
};

const mdLinks = (text) => [...String(text).matchAll(/\[([^\]]*)\]\((\/[^)\s#?]*)[^)]*\)/g)].map((m) => ({ text: m[1].trim(), href: m[2].replace(/\/$/, "") || "/" }));
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}

export function buildLinkGraph(root = ROOT_DEFAULT) {
  const read = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
  const index = read("5-experience-engine/manifests/route-output-index.json").routes;
  const routes = new Set(index.map((r) => r.route));
  const TP = "2-product-and-commercial-core/tour-products";
  const contracts = readdirSync(path.join(root, TP)).filter((f) => f.endsWith(".product-contract.json")).sort().map((f) => read(`${TP}/${f}`));
  const tourRoutes = new Map(contracts.map((c) => [`/${c.slug}`, c]));
  for (const c of contracts) if (c.status === "active") routes.add(`/${c.slug}`);
  const DK = "1-knowledge-and-evidence-core/destination-knowledge";
  const pillars = readdirSync(path.join(root, DK)).filter((f) => f.endsWith(".content.json")).sort().map((f) => ({ route: `/destinations/${f.slice(0, -".content.json".length)}`, src: read(`${DK}/${f}`) }));
  pillars.forEach((p) => routes.add(p.route));

  const edges = []; // { from, to, text, kind }
  const add = (from, to, text, kind) => edges.push({ from, to, text: text ?? "", kind });
  const PAGES = "5-experience-engine/public-website/pages";
  for (const f of readdirSync(path.join(root, PAGES)).filter((n) => n.endsWith(".website-output.json"))) {
    const o = read(`${PAGES}/${f}`);
    for (const s of strings(o.page?.content ?? {})) for (const l of mdLinks(s)) add(o.route, l.href, l.text, "body");
    for (const s of strings(o.page?.faq ?? {})) for (const l of mdLinks(s)) add(o.route, l.href, l.text, "body");
    for (const r of [].concat(o.page?.content?.payload?.related ?? [])) if (r?.href?.startsWith("/")) add(o.route, r.href, r.label, "related");
    for (const n of o.page?.notHere ?? []) add(o.route, n.href, n.topic, "notHere");
    for (const t of o.page?.applicableTours ?? []) add(o.route, t.url, t.name, "applicable");
    for (const a of [].concat(o.page?.content?.payload?.pageContent?.articles ?? [])) if (a?.href?.startsWith?.("/")) add(o.route, a.href, a.title, "hub");
  }
  for (const p of pillars) {
    const d = p.src;
    for (const s of strings({ a: d.answerBlocks, f: d.faqs, s: d.summary, h: d.highlight })) for (const l of mdLinks(s)) add(p.route, l.href, l.text, "body");
    for (const r of d.related_destinations ?? []) {
      const slug = typeof r === "string" ? r : r?.slug;
      if (slug) add(p.route, `/destinations/${slug}`, typeof r === "string" ? r : r.name, "related");
    }
    if (d.travel_guide_link?.href) add(p.route, d.travel_guide_link.href, d.travel_guide_link.label, "related");
    for (const t of toursForModule(contracts, d.pdpModule?.id)) add(p.route, `/${t.slug}`, t.name, "tours");
    add("/destinations", p.route, d.name, "hub");
  }
  for (const c of contracts) {
    if (c.status !== "active") continue;
    for (const m of c.destinationModules ?? []) if (MODULE_PILLAR[m]) add(`/${c.slug}`, MODULE_PILLAR[m], m, "pdp-destination");
    const hub = `/${c.slug.split("/").slice(0, 2).join("/")}`;
    add(hub, `/${c.slug}`, c.name, "hub");
  }
  for (const r of routes) if (/^\/travel-guide\/[^/]+$/.test(r)) add("/travel-guide", r, r, "hub");
  // The three family hubs are in jvto-web's site navigation on every page.
  for (const hub of ["/destinations", "/travel-guide", "/tours"]) add("(site-nav)", hub, hub, "nav");
  return { routes, edges, contracts, tourRoutes, pillars };
}

export function checkLinkGraph(graph, root = ROOT_DEFAULT) {
  const { routes, edges, contracts, tourRoutes, pillars } = graph;
  const problems = [];
  // 1. PDP -> pillar: every destination module with a pillar maps to a live pillar route (jvto-web
  //    TourDetail renders the "Destinations on this tour" links from the same destinationModules).
  for (const c of contracts.filter((x) => x.status === "active")) {
    for (const m of c.destinationModules ?? []) {
      if (MODULE_PILLAR[m] && !routes.has(MODULE_PILLAR[m])) problems.push(`R1 /${c.slug}: ${m} maps to ${MODULE_PILLAR[m]}, which is not a route`);
    }
  }
  // 2. pillar list = destinationModules match (the schema output the page renders).
  for (const p of pillars) {
    const file = path.join(root, "5-experience-engine/json-ld/pages", `${p.route.slice(1).replace(/\//g, "__")}.schema-output.json`);
    if (!existsSync(file)) { problems.push(`R2 ${p.route}: no schema output`); continue; }
    const out = JSON.parse(readFileSync(file, "utf8"));
    const graphNodes = out.json_ld?.["@graph"] ?? [];
    const list = graphNodes.find((n) => String(n["@id"]).endsWith("#tours-including"));
    const listed = (list?.itemListElement ?? []).map((li) => new URL(li.item.url).pathname).sort();
    const expected = toursForModule(contracts, p.src.pdpModule?.id).map((t) => `/${t.slug}`).sort();
    if (JSON.stringify(listed) !== JSON.stringify(expected)) problems.push(`R2 ${p.route}: lists ${listed.length}, destinationModules match ${expected.length}`);
  }
  // 4 + 6. targets exist and are active; anchors are not generic.
  for (const e of edges) {
    const t = tourRoutes.get(e.to);
    if (t && t.status !== "active") problems.push(`R4 ${e.from} -> ${e.to}: product is ${t.status}`);
    else if (FAMILY.test(e.to) && !routes.has(e.to)) problems.push(`R4 ${e.from} -> ${e.to}: no such route`);
    if (e.kind === "body" && GENERIC.test(e.text)) problems.push(`R6 ${e.from} -> ${e.to}: generic anchor "${e.text}"`);
  }
  // 3. guide -> destination (baseline-able), 7. orphans (baseline-able).
  const gaps = [];
  for (const r of [...routes].filter((x) => /^\/travel-guide\/[^/]+$/.test(x)).sort()) {
    if (!edges.some((e) => e.from === r && /^\/destinations\/[^/]+$/.test(e.to))) gaps.push(`R3 ${r}: no edge to a destination`);
  }
  for (const r of [...routes].filter((x) => FAMILY.test(x)).sort()) {
    if (!edges.some((e) => e.to === r && e.from !== r)) gaps.push(`R7 ${r}: orphan, no inbound edge`);
  }
  return { problems, gaps };
}

function main(argv) {
  const { problems, gaps } = checkLinkGraph(buildLinkGraph());
  const file = path.join(ROOT_DEFAULT, BASELINE);
  if (argv.includes("--write-baseline")) {
    writeFileSync(file, JSON.stringify({ note: "Link-graph gaps (R3 guide without a destination edge, R7 orphan) still open. Only remove entries; a new one fails.", gaps }, null, 2) + "\n");
    console.log(`baseline written: ${gaps.length} gap(s)`);
  }
  const known = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).gaps : [];
  const fresh = gaps.filter((g) => !known.includes(g));
  if (argv.includes("--list")) [...problems, ...gaps.map((g) => `${known.includes(g) ? "  (baseline) " : "NEW "}${g}`)].forEach((l) => console.log(l));
  console.log(`link graph: ${problems.length} problem(s), ${gaps.length} known gap(s), ${fresh.length} new gap(s)`);
  return problems.length || fresh.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
