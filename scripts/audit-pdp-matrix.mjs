#!/usr/bin/env node
// Read-only PDP conformance matrix for every tour product contract.
//
//   node scripts/audit-pdp-matrix.mjs                         # contract + rendered schema checks
//   node scripts/audit-pdp-matrix.mjs --web http://127.0.0.1:3000   # also UI + /api/product parity
//   add --write to save state/qa/pdp-matrix.json
//
// Exit 0 = every product passes every cell that ran; 1 = at least one failing cell.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  routeDestinations, mentionedDestinations, climbsIjen, tripSpecificText, superlativeHits,
  earlyStarts, earlyStartSentence, DESTINATIONS,
} from "./lib/pdp-text-rules.mjs";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "2-product-and-commercial-core", "tour-products");
const SCHEMA_DIR = path.join(ROOT, "5-experience-engine", "json-ld", "pages");
const OUT = path.join(ROOT, "state", "qa", "pdp-matrix.json");
const args = process.argv.slice(2);
const WEB = args.includes("--web") ? args[args.indexOf("--web") + 1] : null;
const WRITE = args.includes("--write");

const cell = (pass, detail = []) => ({ pass, detail: pass ? [] : detail });
const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

function findKey(node, key) {
  if (!node || typeof node !== "object") return undefined;
  if (Object.hasOwn(node, key)) return node[key];
  for (const v of Object.values(node)) {
    const hit = findKey(v, key);
    if (hit !== undefined) return hit;
  }
  return undefined;
}

function visitedDestinations(pkg) {
  const seen = new Set();
  for (const day of pkg.itineraryDays ?? []) {
    for (const a of day.activities ?? []) {
      if (a.type !== "TouristAttractionVisit") continue;
      for (const name of mentionedDestinations(`${a.name ?? ""} ${a.location ?? ""}`)) seen.add(name);
    }
  }
  return seen;
}

const decode = (html) => html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function auditOne(file) {
  const pkg = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  const route = routeDestinations(pkg);
  const ijen = climbsIjen(pkg);
  const inc = pkg.inclusions ?? [];
  const fit = pkg.audienceFit ?? [];
  const fitText = JSON.stringify(fit);
  const stages = pkg.journeyResponsibility?.stages ?? [];
  const end = pkg.endCity ?? "";
  const origin = pkg.originCity ?? "";
  const days = pkg.itineraryDays ?? [];
  const cells = {};

  // 1. Pace and early starts are told to the guest in the audience fit.
  {
    const starts = earlyStarts(pkg);
    const d = [];
    if (!pkg.physicalDifficulty) d.push("physicalDifficulty missing");
    if (pkg.difficulty?.overall && pkg.physicalDifficulty !== pkg.difficulty.overall) d.push(`physicalDifficulty ${pkg.physicalDifficulty} != difficulty.overall ${pkg.difficulty.overall}`);
    if (!fitText.includes(`Effort level: ${String(pkg.physicalDifficulty).replace(/_/g, " ")}.`)) d.push("audienceFit lacks the effort level");
    if (starts.length && !fitText.includes(JSON.stringify(earlyStartSentence(starts)).slice(1, -1))) d.push(`audienceFit lacks "${earlyStartSentence(starts)}"`);
    if (ijen && !starts.some((s) => days.find((x) => x.day === s.day)?.activities?.some((a) => /ijen/i.test(`${a.name} ${a.location}`) && a.timeWindow === s.time))) {
      d.push("Ijen climb has no pre-dawn start in the itinerary");
    }
    cells.paceEarlyStart = cell(d.length === 0, d);
  }

  // 2. Transfers: pickup from origin, final transfer into the end city, ferry only on Bali legs.
  {
    const d = [];
    const last = days.at(-1)?.activities?.at(-1);
    const firstMove = days[0]?.activities?.find((a) => a.type === "TravelAction");
    if (!firstMove || days[0].activities.indexOf(firstMove) > 1 || !/pick ?up|transfer/i.test(`${firstMove.name} ${firstMove.description}`)) {
      d.push("day 1 does not open with the pickup transfer");
    }
    if (!new RegExp(end, "i").test(`${last?.name ?? ""} ${last?.toLocation ?? ""} ${last?.location ?? ""}`)) d.push(`last activity does not end in ${end}`);
    if (!inc.some((s) => /^Private Transport/i.test(s))) d.push("private transport inclusion missing");
    const bali = /bali/i.test(`${origin} ${end}`);
    const ferry = inc.some((s) => /ferry/i.test(s));
    if (ferry !== bali) d.push(bali ? "Bali leg without ferry inclusion" : "ferry inclusion on a trip with no Bali leg");
    cells.transfers = cell(d.length === 0, d);
  }

  // 3. Inclusions = itinerary.
  {
    const d = [];
    const visited = visitedDestinations(pkg);
    for (const name of route) if (!visited.has(name)) d.push(`route names ${name} but no itinerary visit`);
    for (const name of visited) if (!route.has(name)) d.push(`itinerary visits ${name} but route omits it`);
    const jeep = inc.some((s) => /jeep/i.test(s));
    if (jeep !== route.has("Mount Bromo")) d.push(jeep ? "jeep inclusion without Bromo" : "Bromo without jeep inclusion");
    const hotel = inc.some((s) => /hotel accommodation/i.test(s));
    if (hotel !== (pkg.accommodationPlan?.length ?? 0) > 0) d.push("hotel inclusion disagrees with accommodationPlan");
    if (inc.some((s) => /gas mask/i.test(s)) !== ijen) d.push("gas mask inclusion disagrees with Ijen route");
    if (inc.some((s) => /^Health Screening/i.test(s)) !== ijen) d.push("health screening inclusion disagrees with Ijen route");
    cells.inclusionsMatchItinerary = cell(d.length === 0, d);
  }

  // 4. Ijen only on Ijen routes; the screening rule has one home on the page (Mandatory Requirements),
  // so the Health & safety line does not restate it (owner decision 2026-11-20, A1).
  {
    const d = [];
    if (pkg.health_requirements?.includes_ijen !== ijen) d.push("health_requirements.includes_ijen disagrees with route");
    if ((pkg.beforeYouGo?.health?.includesIjen ?? ijen) !== ijen) d.push("beforeYouGo.health.includesIjen disagrees with route");
    const scoped = Object.values(tripSpecificText(pkg)).join("\n");
    if (!ijen) {
      if (/ijen/i.test(scoped)) d.push("non-Ijen route mentions Ijen");
      if (/physician|medical check|gas mask|health screening/i.test(scoped)) d.push("non-Ijen route mentions screening/physician/gas mask");
    } else {
      if (!stages.some((s) => /ijen health/i.test(s.stage))) d.push("journey lacks Ijen health stage");
      if (!fit.some((f) => f.audienceId === "ijen-screening-prepared")) d.push("audienceFit lacks Ijen screening item");
      if (/screening/i.test(pkg.marketing?.safetyPositioning ?? "")) d.push("safetyPositioning restates the screening");
    }
    cells.ijenScope = cell(d.length === 0, d);
  }

  // 5. Plan B covers exactly this route.
  {
    const d = [];
    const affected = new Set((pkg.closure_plan_b?.affected_destination_names ?? []).map((n) => DESTINATIONS.find((x) => x.match.test(n))?.name).filter(Boolean));
    if (!sameSet(affected, route)) d.push(`closure_plan_b ${[...affected]} != route ${[...route]}`);
    if (!stages.some((s) => /plan b/i.test(s.stage))) d.push("journey lacks Plan B stage");
    cells.planB = cell(d.length === 0, d);
  }

  // 6. Guide and vehicle model, with guide destinations equal to the route.
  {
    const d = [];
    const transport = inc.find((s) => /^Private Transport/i.test(s)) ?? "";
    if (!/MPV for 1-3 guests/.test(transport) || !/Hiace/.test(transport)) d.push("vehicle model by group size missing");
    const guide = inc.find((s) => /^Tour Guides/i.test(s)) ?? "";
    if (!/1-3 guests, a driver-guide/.test(guide) || !/4\+ guests/.test(guide)) d.push("guide model by group size missing");
    const listed = new Set(mentionedDestinations(guide.match(/\(([^)]*)\)/)?.[1] ?? ""));
    const guided = new Set([...route].filter((n) => !["Malang City", "Taman Safari Prigen"].includes(n)));
    if (!sameSet(listed, guided)) d.push(`guide destinations ${[...listed]} != route ${[...guided]}`);
    cells.guideVehicleModel = cell(d.length === 0, d);
  }

  // 7. Final handover in the end city, stated the same way everywhere.
  {
    const d = [];
    if (pkg.pickup_coverage?.end_city && pkg.pickup_coverage.end_city !== end) d.push("pickup_coverage.end_city != endCity");
    if (!new RegExp(end, "i").test(stages.at(-1)?.commitment ?? "") || !/handover/i.test(stages.at(-1)?.stage ?? "")) d.push("last journey stage is not the final handover in the end city");
    if (!fitText.includes(`Final handover: ${end}`)) d.push("audienceFit lacks final handover");
    cells.finalHandover = cell(d.length === 0, d);
  }

  // 8. Audience fit visible = touristType, no fallback.
  {
    const d = [];
    const labels = fit.map((f) => f.label);
    if (!fit.length) d.push("audienceFit empty");
    for (const f of fit) {
      if (!f.fitReason) d.push(`${f.audienceId}: fitReason empty`);
      if (!f.preparationNeeded?.length) d.push(`${f.audienceId}: preparationNeeded empty`);
    }
    if (!isDeepStrictEqual(pkg.marketing?.perfectFor ?? [], labels)) d.push("marketing.perfectFor != audienceFit labels");
    try {
      const schema = JSON.parse(await readFile(path.join(SCHEMA_DIR, file.replace(".product-contract.json", ".schema-output.json")), "utf8"));
      const tt = findKey(schema.json_ld, "touristType");
      if (!isDeepStrictEqual(tt ?? [], labels)) d.push("rendered schema touristType != audienceFit labels (re-render?)");
    } catch {
      d.push("rendered schema output missing");
    }
    cells.audienceFitTouristType = cell(d.length === 0, d);
  }

  // 9. UI = /api/product/[slug] = schema (only with --web).
  if (WEB) {
    const d = [];
    const labels = fit.map((f) => f.label);
    try {
      const api = await (await fetch(`${WEB}/api/product/${encodeURIComponent(pkg.slug)}`)).json();
      if (!isDeepStrictEqual(api?.marketing?.perfectFor ?? null, labels)) d.push("API perfectFor != audienceFit labels");
      const html = decode(await (await fetch(`${WEB}/${pkg.slug}`)).text());
      for (const f of fit) {
        if (!html.includes(f.label)) d.push(`UI lacks label "${f.label}"`);
        if (!html.includes(f.fitReason)) d.push(`UI lacks fitReason of ${f.audienceId}`);
        for (const p of f.preparationNeeded ?? []) if (!html.includes(p)) d.push(`UI lacks preparation "${p.slice(0, 40)}"`);
      }
      const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
      for (const l of labels) if (!ld.includes(JSON.stringify(l))) d.push(`page JSON-LD lacks touristType "${l}"`);
    } catch (error) {
      d.push(`web fetch failed: ${error.message}`);
    }
    cells.uiApiSchemaParity = cell(d.length === 0, d);
  }

  // 10. Route scope: every destination named in trip-specific text is on the route.
  {
    const d = [];
    for (const [field, text] of Object.entries(tripSpecificText(pkg))) {
      for (const name of mentionedDestinations(text)) if (!route.has(name)) d.push(`${field} names ${name}, not on route`);
    }
    cells.routeScope = cell(d.length === 0, d);
  }

  // 11. No superlatives in visible text.
  {
    const hits = superlativeHits(pkg);
    cells.noSuperlatives = cell(hits.length === 0, hits.map((h) => `${h.at}: "${h.word}" … ${h.text}`));
  }

  return { slug: pkg.slug, pass: Object.values(cells).every((c) => c.pass), cells };
}

const files = (await readdir(DIR)).filter((f) => f.endsWith(".product-contract.json")).sort();
const products = [];
for (const file of files) products.push(await auditOne(file));
const cellNames = Object.keys(products[0]?.cells ?? {});
const summary = {
  products: products.length,
  pass: products.filter((p) => p.pass).length,
  failingCells: Object.fromEntries(cellNames.map((c) => [c, products.filter((p) => !p.cells[c].pass).length])),
  webParityChecked: Boolean(WEB),
};
const report = { schema_version: 1, generated_by: "scripts/audit-pdp-matrix.mjs", summary, products };
if (WRITE) {
  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, `${JSON.stringify(report, null, 2)}\n`);
}
console.log(JSON.stringify(summary, null, 2));
for (const p of products) {
  if (p.pass) continue;
  console.log(`\n✗ ${p.slug}`);
  for (const [name, c] of Object.entries(p.cells)) if (!c.pass) for (const line of c.detail.slice(0, 6)) console.log(`  ${name}: ${line}`);
}
process.exitCode = summary.pass === summary.products ? 0 : 1;
