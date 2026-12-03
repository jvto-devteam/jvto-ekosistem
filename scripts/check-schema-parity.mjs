#!/usr/bin/env node
// check-schema-parity: the offline half of the strategy report's CI rules (R1, R2, R4, R6, R7, R8, R9).
//
// Judged on ekosistem ARTIFACTS (5-experience-engine/json-ld/pages/*.schema-output.json), never on
// rendered HTML: the rendered page is jvto-web's job (validate-dom-parity.mjs, R3). Every rule is a
// fact this repo claims in the graph, so a failure is a data or builder defect, not a copy preference.
//
// R1 @id resolution      every bare {@id} reference resolves in the same graph or in a known registry
// R2 rating eligibility  aggregateRating only on Product/TouristTrip, count>=1, value>0, matches review[]
// R4 date honesty        dateModified equals the source lastReviewed (never a build timestamp)
// R6 locked facts        no incorporation year in a founding slot, SE.35 is not SE.1658
// R7 type discipline     destinations/detail carries TouristDestination; MedicalProcedure is absent
// R8 one name            TouristDestination/TouristAttraction name equals the source canonical name
// R9 status freshness    ops/volcanic-status.json is within its own staleAfterHours (48h default)
// G6 fan-out coverage    every G6 sub-question on the three pillars is answered by a block that the built
//                        FAQPage actually renders (scripts/lib/fanout-contract.mjs, PRIORITIES G6)
//
// Usage: node scripts/check-schema-parity.mjs [--now=<iso>] [--verbose]
// Exit 0 = all rules pass, 1 = at least one rule failed, 2 = could not run.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { validateFanout } from "./lib/fanout-contract.mjs";

const ROOT = process.cwd();
const PAGES_DIR = process.env.PARITY_PAGES_DIR || path.join(ROOT, "5-experience-engine/json-ld/pages");
const GROUPS_PATH = path.join(ROOT, "5-experience-engine/contracts/schema-route-groups.json");
const DEST_DIR = path.join(ROOT, "1-knowledge-and-evidence-core/destination-knowledge");
const PEOPLE_PATH = path.join(ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json");
const ENTITIES_PATH = path.join(ROOT, "1-knowledge-and-evidence-core/organization-identity/external-entities.json");
const WEB_ROOT = process.env.JVTO_WEB_PATH ?? path.resolve(ROOT, "..", "jvto-web");
const STATUS_PATH = path.join(WEB_ROOT, "public/ops/volcanic-status.json");
const FANOUT_PATH = path.join(DEST_DIR, "fanout-coverage.json");
const ROUTE_INDEX_PATH = path.join(ROOT, "5-experience-engine/manifests/route-output-index.json");
const G6_LABEL = "G6 fan-out coverage";
const SITE = "https://javavolcano-touroperator.com";
const DEFAULT_STALE_HOURS = 48;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const NOW = arg("now") ? new Date(arg("now")) : new Date();
const VERBOSE = process.argv.includes("--verbose");
const typesOf = (n) => [].concat(n?.["@type"] ?? []);
const isRefOnly = (n) => Object.keys(n).every((k) => k === "@id");
const has = (arr, v) => Array.isArray(arr) && arr.includes(v);

async function readJson(p) {
  return JSON.parse(await readFile(p, "utf8"));
}

async function loadPages() {
  const files = (await readdir(PAGES_DIR)).filter((f) => f.endsWith(".schema-output.json"));
  const pages = [];
  for (const file of files) {
    const doc = await readJson(path.join(PAGES_DIR, file));
    pages.push({ file, route: doc.route, nodes: doc.json_ld?.["@graph"] ?? [] });
  }
  return pages;
}

/** @id values defined elsewhere on purpose: registries plus the cross-page fragments the repo already uses. */
async function loadRegistryIds() {
  const ids = new Set();
  for (const rel of [PEOPLE_PATH, ENTITIES_PATH]) {
    try {
      const data = await readJson(rel);
      for (const record of data.records ?? []) if (record.id) ids.add(record.id);
      for (const person of data.leadership ?? []) if (person.id) ids.add(`${SITE}/why-jvto/our-team/${person.id}#person`);
      for (const member of data.crew?.roster ?? []) if (member.code) ids.add(`${SITE}/why-jvto/our-team/${member.code}#person`);
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
    }
  }
  return ids;
}

// Fragments that are legitimately defined on one page and referenced from another.
const CROSS_PAGE_FRAGMENTS = ["#organization", "#website", "#person", "#tour", "#attraction", "#destination"];
const CROSS_PAGE_PREFIXES = ["/entity/#"];
function isCrossPage(id) {
  if (CROSS_PAGE_FRAGMENTS.some((f) => id.endsWith(f))) return true;
  if (CROSS_PAGE_PREFIXES.some((p) => id.includes(p))) return true;
  if (/#day-\d+$/.test(id)) return true;
  if (/#legislation-[a-z0-9-]+$/.test(id)) return true;
  return false;
}

function groupFor(route, rules) {
  return rules.find((r) => {
    try { return new RegExp(r.pattern).test(route); } catch { return false; }
  });
}

// ── R1 ────────────────────────────────────────────────────────────────────────
function ruleR1(pages, registryIds) {
  const failures = [];
  for (const { route, nodes } of pages) {
    const defined = new Set(nodes.filter((n) => !isRefOnly(n)).map((n) => n["@id"]).filter(Boolean));
    for (const node of nodes) {
      const id = node["@id"];
      if (!id) continue;
      if (!isRefOnly(node)) continue; // a full or typed definition resolves on its own
      if (defined.has(id) || registryIds.has(id) || isCrossPage(id)) continue;
      failures.push(`${route}: bare @id not defined in graph and not in a registry — ${id}`);
    }
  }
  return failures;
}

// ── R2 ────────────────────────────────────────────────────────────────────────
function ruleR2(pages) {
  const failures = [];
  for (const { route, nodes } of pages) {
    for (const node of nodes) {
      if (node.aggregateRating == null) continue;
      const types = typesOf(node);
      if (!has(types, "Product") && !has(types, "TouristTrip")) {
        failures.push(`${route}: aggregateRating on ${types.join("+") || "untyped"} (only Product/TouristTrip may carry one)`);
        continue;
      }
      const { ratingValue, reviewCount } = node.aggregateRating;
      if (!(Number(reviewCount) >= 1)) failures.push(`${route}: reviewCount ${reviewCount} on ${node["@id"]}`);
      if (!(Number(ratingValue) > 0)) failures.push(`${route}: ratingValue ${ratingValue} on ${node["@id"]}`);
      const reviews = [].concat(node.review ?? []).filter((r) => r && typeof r === "object");
      if (reviews.length) {
        const ratings = reviews.map((r) => Number(r.reviewRating?.ratingValue)).filter((n) => Number.isFinite(n));
        if (ratings.length) {
          const mean = ratings.reduce((a, b) => a + b, 0) / ratings.length;
          if (Math.abs(mean - Number(ratingValue)) > 0.06) {
            failures.push(`${route}: ratingValue ${ratingValue} != mean of review[] ${mean.toFixed(2)} on ${node["@id"]}`);
          }
        }
      }
    }
  }
  return failures;
}

// ── R4 ────────────────────────────────────────────────────────────────────────
async function sourceLastReviewed(slug) {
  try {
    const dest = await readJson(path.join(DEST_DIR, `${slug}.content.json`));
    return dest.lastReviewed ?? null;
  } catch { return null; }
}

async function ruleR4(pages) {
  const failures = [];
  for (const { route, nodes } of pages) {
    const m = /^\/destinations\/([^/]+)$/.exec(route);
    if (!m) continue;
    const expected = await sourceLastReviewed(m[1]);
    const webPage = nodes.find((n) => has(typesOf(n), "WebPage"));
    const actual = webPage?.dateModified;
    if (!actual) { failures.push(`${route}: WebPage.dateModified missing`); continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(actual))) {
      failures.push(`${route}: dateModified "${actual}" is not a date-only source date (build timestamps are not a freshness signal)`);
    }
    if (expected && String(actual) !== String(expected)) {
      failures.push(`${route}: dateModified ${actual} != source lastReviewed ${expected}`);
    }
  }
  return failures;
}

// ── R6 ────────────────────────────────────────────────────────────────────────
function walk(node, visit) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, visit));
  if (!node || typeof node !== "object") return;
  visit(node);
  for (const value of Object.values(node)) walk(value, visit);
}

function ruleR6(pages) {
  const failures = [];
  for (const { route, nodes } of pages) {
    for (const node of nodes) {
      walk(node, (n) => {
        for (const [key, value] of Object.entries(n)) {
          if (/incorporation/i.test(key) && value != null) {
            failures.push(`${route}: ${key} is filled (${value}); incorporation year is not a brand fact`);
          }
          if (key === "foundingDate" && String(value) === "2023") {
            failures.push(`${route}: foundingDate 2023 is the PT incorporation year, not the brand era (2015)`);
          }
          if (key === "legislationIdentifier" && String(value).includes("SE.35/") && String(value).includes("SE.1658")) {
            failures.push(`${route}: one node claims both SE.35 and SE.1658`);
          }
        }
      });
    }
  }
  return failures;
}

// ── R7 + R8 ───────────────────────────────────────────────────────────────────
async function canonicalName(slug) {
  try {
    const dest = await readJson(path.join(DEST_DIR, `${slug}.content.json`));
    return dest.tourist_attraction_facts?.name ?? dest.name ?? null;
  } catch { return null; }
}

function ruleR7R8(pages, groups) {
  const failures = [];
  for (const { route, nodes } of pages) {
    const group = groups.find((g) => g.enforcement === "ekosistem-artifact" && typeof g.pattern === "string" && new RegExp(g.pattern).test(route));
    if (group?.group === "destinations/detail") {
      if (!nodes.some((n) => has(typesOf(n), "TouristDestination"))) failures.push(`${route}: TouristDestination missing`);
    }
    for (const node of nodes) {
      if (has(typesOf(node), "MedicalProcedure")) failures.push(`${route}: MedicalProcedure is not an eligible type for this content`);
    }
  }
  return failures;
}

async function ruleR8(pages) {
  const failures = [];
  for (const { route, nodes } of pages) {
    const m = /^\/destinations\/([^/]+)$/.exec(route);
    if (!m) continue;
    const expected = await canonicalName(m[1]);
    if (!expected) continue;
    const dest = nodes.find((n) => has(typesOf(n), "TouristDestination"));
    const attraction = nodes.find((n) => has(typesOf(n), "TouristAttraction"));
    for (const node of [dest, attraction].filter(Boolean)) {
      if (node.name && node.name !== expected && !has(node.alternateName, expected)) {
        failures.push(`${route}: ${typesOf(node).join("+")}.name "${node.name}" != canonical "${expected}"`);
      }
    }
  }
  return failures;
}

// ── R9 ────────────────────────────────────────────────────────────────────────
async function ruleR9() {
  let status;
  try {
    status = await readJson(STATUS_PATH);
  } catch (err) {
    if (err.code === "ENOENT") return [`status file not found at ${STATUS_PATH} (set JVTO_WEB_PATH)`];
    throw err;
  }
  const staleHours = Number(status.staleAfterHours ?? status.stale_after_hours ?? DEFAULT_STALE_HOURS);
  const stamp = status.updated_at ?? status.last_verified;
  if (!stamp) return ["ops/volcanic-status.json has no updated_at/last_verified"];
  const ageHours = (NOW - new Date(stamp)) / 36e5;
  if (!Number.isFinite(ageHours)) return [`unparseable status timestamp "${stamp}"`];
  if (ageHours > staleHours) {
    return [`status is ${ageHours.toFixed(1)}h old, above the ${staleHours}h limit (updated_at ${stamp})`];
  }
  return [];
}

// ── G6 ────────────────────────────────────────────────────────────────────────
// PRIORITIES G6: the eight fan-out sub-questions, on Ijen, Bromo and Tumpak Sewu, each answered by a block
// that the built FAQPage renders. The contract itself lives in destination-knowledge/fanout-coverage.json;
// the rule is pure logic, so the seeded-defect test in scripts/test/fanout-contract.test.mjs can prove it fails.
let g6Summary = "";
async function ruleG6(pages) {
  let contract;
  try {
    contract = await readJson(FANOUT_PATH);
  } catch (err) {
    if (err.code === "ENOENT") return [`fan-out contract not found at ${FANOUT_PATH}`];
    throw err;
  }
  const destinations = [];
  for (const file of (await readdir(DEST_DIR)).filter((f) => f.endsWith(".content.json")).sort()) {
    destinations.push({ slug: file.slice(0, -".content.json".length), doc: await readJson(path.join(DEST_DIR, file)) });
  }
  const routes = new Set((await readJson(ROUTE_INDEX_PATH)).routes.map((r) => r.route));
  const faqQuestions = {};
  for (const { route, nodes } of pages) {
    const m = /^\/destinations\/([^/]+)$/.exec(route);
    if (!m) continue;
    const faq = nodes.find((n) => has(typesOf(n), "FAQPage"));
    faqQuestions[m[1]] = [].concat(faq?.mainEntity ?? []).map((q) => q?.name).filter(Boolean);
  }
  const { failures, covered, total } = validateFanout({ contract, destinations, routes, faqQuestions });
  g6Summary = `${covered}/${total} cells on ${(contract.pillars ?? []).length} pillars`;
  return failures;
}

async function main() {
  const pages = await loadPages();
  if (!pages.length) throw new Error(`no schema outputs under ${PAGES_DIR}`);
  const groupsDoc = await readJson(GROUPS_PATH);
  const groups = Object.entries(groupsDoc.groups ?? {}).map(([group, def]) => ({ group, ...def }));
  const registryIds = await loadRegistryIds();

  const rules = [
    ["R1 @id resolution", () => ruleR1(pages, registryIds)],
    ["R2 rating eligibility", () => ruleR2(pages)],
    ["R4 date honesty", () => ruleR4(pages)],
    ["R6 locked facts", () => ruleR6(pages)],
    ["R7 type discipline", () => ruleR7R8(pages, groups)],
    ["R8 canonical name", () => ruleR8(pages)],
    ...(process.env.PARITY_SKIP_STATUS ? [] : [["R9 status freshness", () => ruleR9()]]),
    [G6_LABEL, () => ruleG6(pages)],
  ];

  let failed = 0;
  console.log(`schema parity — ${pages.length} pages — ${NOW.toISOString()}`);
  for (const [label, run] of rules) {
    const failures = await run();
    if (failures.length) {
      failed += failures.length;
      console.log(`FAIL ${label} (${failures.length})`);
      for (const line of (VERBOSE ? failures : failures.slice(0, 8))) console.log(`       ${line}`);
      if (!VERBOSE && failures.length > 8) console.log(`       … ${failures.length - 8} more`);
    } else {
      console.log(`ok   ${label}${label === G6_LABEL && g6Summary ? ` — ${g6Summary}` : ""}`);
    }
  }
  console.log(failed ? `\n${failed} parity failure(s)` : "\nall parity rules passed");
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error("check-schema-parity: could not run —", err.message);
  process.exit(2);
});
