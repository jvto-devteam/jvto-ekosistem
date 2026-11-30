#!/usr/bin/env node
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { validateArtifacts } from "./lib/validate-route-schema-contract.mjs";
import { ORGANIZATION_CLASS, singletonClassOf, typesOf } from "./lib/schema-contract.mjs";

const ROOT = process.cwd();
const PAGES_DIR = "5-experience-engine/json-ld/pages";
const ROUTE_INDEX_PATH = "5-experience-engine/manifests/route-output-index.json";
// T03. Per-group schema contract. Judged against the artifacts read below, never
// against rendered HTML — the contract's own `scope` field says so, and the
// per-group `webAssembledTypes` it records are deliberately not read here.
const SCHEMA_GROUPS_PATH = "5-experience-engine/contracts/schema-route-groups.json";
const INTERNAL_ID_PREFIX = "https://javavolcano-touroperator.com/";
const EXTERNAL_ENTITIES_PATH = "1-knowledge-and-evidence-core/organization-identity/external-entities.json";
const PEOPLE_PATH = "1-knowledge-and-evidence-core/people-and-crew/people.json";
// Tour-product PDP routes only — matches generate-tourist-trip-schema.mjs's own
// PDP_ROUTE_RE. Used below to exempt each PDP route's own `#webpage` self-reference
// from the dangling-reference check.
const PDP_ROUTE_RE = /^\/tours\/(from-bali|from-surabaya)\//;

/**
 * @id values from the external-entity registry. These are defined in full on one
 * route and referenced from every other, so a per-route dangling check would
 * flag every reference. Cross-route resolution is the point of the registry.
 */
/**
 * Person @id values for the founder and published crew.
 *
 * Same situation as the entity registry above: each Person is defined in full
 * on its own /why-jvto/our-team/<code> route and referenced by @id from
 * elsewhere — the Organization's `founder` and `employee` edges point at them
 * from every page that carries the org node. Resolving across routes is the
 * point of a stable @id, so a per-route check would flag every one of them.
 */
async function loadPeopleIds() {
  try {
    const raw = await readFile(path.join(ROOT, PEOPLE_PATH), "utf8");
    const people = JSON.parse(raw);
    const site = "https://javavolcano-touroperator.com";
    const ids = new Set();
    for (const person of people.leadership ?? []) {
      if (person.public !== false && person.id) {
        ids.add(`${site}/why-jvto/our-team/${person.id}#person`);
      }
    }
    for (const member of people.crew?.roster ?? []) {
      if (member.public !== false && member.rendered !== false && member.code) {
        ids.add(`${site}/why-jvto/our-team/${member.code}#person`);
        // 2026-10-14: the retired `/#crew-<code>` id is no longer accepted. A Review's
        // `itemReviewed` now names the same `…/our-team/<code>#person` id the profile defines.
      }
    }
    // The founder's node is built by jvto-web (entityGraph.ts). This exemption
    // stays, but its original justification was wrong and is corrected here
    // rather than deleted, because it is the reason a real defect went unseen
    // for three weeks.
    //
    // It used to read: "merged into the same combined @graph at render time, so
    // the Organization's `founder` edge resolves there. It only looks dangling
    // here because this check reads one ekosistem file in isolation."
    //
    // Measured 2026-09-09 against the live sitemap, before the fix: of the 23
    // routes where this @id appeared, it resolved on 2 — `/` and `/verify-jvto`
    // — and dangled on the other 21. There was no global injection. jvto-web's
    // own docs named `(website)/layout.tsx` as the injection point; that file
    // emits no JSON-LD at all.
    //
    // Since jvto-web `T04_FIX_DANGLING_FOUNDER_REFS`, resolveGlobalEntityNodes()
    // appends the definition to any page that references it, so the edge now
    // does resolve on the rendered page. The exemption is therefore correct
    // NOW — but it is correct because of a fix, not because reading one file in
    // isolation was ever the whole story. Verify with
    // `npm run audit:website-live`, not from this comment.
    ids.add(`${site}/#agung-sambuko`);
    // The doctor and the two BBKSDA circulars are defined by jvto-web (entityGraph.ts) and appended by
    // resolveGlobalEntityNodes to any page that references them, exactly like the founder.
    for (const id of ["#dr-ahmad-irwandanu", "#term-se35", "#term-se1658"]) ids.add(`${site}/${id}`);
    return ids;
  } catch {
    return new Set();
  }
}

async function loadRegistryIds() {
  try {
    const raw = await readFile(path.join(ROOT, EXTERNAL_ENTITIES_PATH), "utf8");
    return new Set((JSON.parse(raw).records ?? []).map((record) => record.id));
  } catch {
    return new Set();
  }
}

// Broader than the singleton set on purpose: the singleton rule is about JVTO's
// own node, while the identity rule below applies to every organisation in the
// graph, third parties included.
const ORGANIZATION_ANY = new Set([
  "Organization",
  "TravelAgency",
  "LocalBusiness",
  "GovernmentOrganization",
  "NGO",
  "Corporation",
  "EducationalOrganization",
]);

/**
 * Every organisation node must carry an @id — either a full definition or a bare
 * reference. An anonymous organisation cannot be linked across pages, which is
 * what left "Detik.com" on one page unrelated to "Detik.com" on another and made
 * JVTO's chain of authority unreadable to a machine.
 */
export function checkOrganizationIdentity(graph, route) {
  const violations = [];
  function walk(value) {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const types = typesOf(value).filter(Boolean);
    if (types.some((type) => ORGANIZATION_ANY.has(type)) && !value["@id"]) {
      violations.push(`${route}: organization node without @id (${value.name ?? "unnamed"})`);
    }
    Object.values(value).forEach(walk);
  }
  walk(graph["@graph"] ?? []);
  return violations;
}

export function checkNoMissingIds(graph, route) {
  return (graph["@graph"] ?? [])
    .filter((node) => !node["@id"])
    .map(() => `${route}: node missing @id`);
}

export function checkNoDuplicateSingletons(graph, route) {
  const seen = new Map();
  const violations = [];
  for (const node of graph["@graph"] ?? []) {
    const cls = singletonClassOf(node);
    if (!cls) continue;
    if (seen.has(cls) && seen.get(cls) !== node["@id"]) {
      violations.push(`${route}: more than one ${cls} node`);
    }
    seen.set(cls, node["@id"]);
  }
  return violations;
}

/**
 * Decision `org-rating-removed` (2026-11-26): no aggregateRating on an Organization,
 * LocalBusiness or TravelAgency node. Google's review-snippet policy treats it as
 * self-serving and forbids ratings aggregated from other websites.
 */
const ORG_TYPES = new Set(["Organization", "LocalBusiness", "TravelAgency"]);
export function checkNoOrganizationRating(graph, route) {
  const violations = [];
  for (const node of graph["@graph"] ?? []) {
    const types = [].concat(node["@type"] ?? []);
    if (node.aggregateRating && types.some((t) => ORG_TYPES.has(t))) {
      violations.push(`${route}: aggregateRating on ${types.join("+")} ${node["@id"] ?? ""} (decision org-rating-removed)`);
    }
  }
  return violations;
}

/**
 * Also walks nested `node.review?.reviewRating` (a Review node embedded inside a
 * Product, e.g. the 217 review-detail pages), not just top-level
 * `node.aggregateRating` — a zero/malformed nested rating (e.g. a sync defaulting
 * an unmapped Google star enum to `star: 0`, or a non-number star) used to sail
 * through undetected because this check only ever inspected the top level. Nested
 * reviewRating has no `reviewCount` field, so that half of the check doesn't apply
 * there; it's judged on `ratingValue` alone, including a non-numeric value (e.g. a
 * string star that reached the output graph) via an explicit NaN check.
 */
export function checkNoZeroRatings(graph, route) {
  const violations = [];
  for (const node of graph["@graph"] ?? []) {
    const rating = node.aggregateRating;
    if (rating && (Number(rating.reviewCount) < 1 || Number(rating.ratingValue) <= 0)) {
      violations.push(`${route}: aggregateRating with reviewCount=${rating.reviewCount} ratingValue=${rating.ratingValue}`);
    }

    // A top-level Review node carries its own reviewRating; nested ones sit under `review`.
    const nestedReviews = Array.isArray(node.review) ? node.review : node.review ? [node.review] : [];
    const ownReview = [].concat(node["@type"]).includes("Review") ? [node] : [];
    for (const nestedReview of [...ownReview, ...nestedReviews]) {
      const reviewRating = nestedReview?.reviewRating;
      if (!reviewRating) continue;
      const numericValue = Number(reviewRating.ratingValue);
      if (Number.isNaN(numericValue) || numericValue <= 0) {
        violations.push(`${route}: review.reviewRating with ratingValue=${JSON.stringify(reviewRating.ratingValue)}`);
      }
    }
  }
  return violations;
}

export function checkDanglingReferences(graph, route, registryIds = new Set()) {
  const nodes = graph["@graph"] ?? [];
  const knownIds = new Set(nodes.map((node) => node["@id"]));
  const violations = [];

  function isInternalGraphReference(id) {
    return typeof id === "string" && id.startsWith(INTERNAL_ID_PREFIX) && id.includes("#");
  }

  // TouristTrip's `mainEntityOfPage` on the 17 PDP routes points at this route's
  // own `#webpage` node — but WebPage is deliberately NOT emitted by ekosistem for
  // these routes (scripts/lib/build-tourist-trip.mjs's own scope-boundary doc:
  // "WebPage/BreadcrumbList/Product/... stay locally built in jvto-web"). jvto-web
  // builds that WebPage node itself and merges it into the same combined @graph at
  // render time, so the reference resolves there — it only looks dangling here
  // because this check inspects one ekosistem file's @graph in isolation. Exempt
  // only the current route's own #webpage id, and only on PDP routes, so a real
  // missing/mistyped WebPage reference elsewhere still gets caught.
  const expectedExternalWebPageId =
    typeof route === "string" && PDP_ROUTE_RE.test(route)
      ? `${INTERNAL_ID_PREFIX.slice(0, -1)}${route}#webpage`
      : null;

  // Every page's WebPage.isPartOf points at the site's WebSite node (isPartOf takes a
  // CreativeWork, so it cannot point at #organization). ekosistem never emits that WebSite
  // node; jvto-web's PageJsonLdCombined adds it to every combined page graph, so here it
  // only looks dangling for the same reason as the PDP #webpage above. Whether the combined
  // page really defines it is checked on the live HTML by extract-jsonld-nodes.mjs.
  const siteWebSiteId = `${INTERNAL_ID_PREFIX}#website`;

  // WebPage.breadcrumb on the destination pillars points at the route's own #breadcrumb. Same reason
  // as #website: jvto-web owns BreadcrumbList on every page (forbidden in every artifact by
  // schema-route-groups.json) and adds it to the combined graph, so only this route's own id is exempt.
  const ownBreadcrumbId =
    typeof route === "string" && /^\/destinations\/[^/]+$/.test(route) ? `${INTERNAL_ID_PREFIX.slice(0, -1)}${route}#breadcrumb` : null;

  function walk(value) {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (!value || typeof value !== "object") return;

    const keys = Object.keys(value);
    if (
      keys.length === 1 &&
      keys[0] === "@id" &&
      isInternalGraphReference(value["@id"]) &&
      !knownIds.has(value["@id"]) &&
      !registryIds.has(value["@id"]) &&
      value["@id"] !== expectedExternalWebPageId &&
      value["@id"] !== siteWebSiteId &&
      value["@id"] !== ownBreadcrumbId
    ) {
      violations.push(`${route}: dangling @id reference ${value["@id"]}`);
      return;
    }
    Object.values(value).forEach(walk);
  }

  nodes.forEach(walk);
  return violations;
}

export function checkTouristTripConfidence(source, route) {
  const violations = [];
  const trip = (source?.json_ld?.["@graph"] ?? []).find((node) => typesOf(node).includes("TouristTrip"));
  if (!trip) return violations;

  const traces = Array.isArray(source.source_trace) ? source.source_trace : [source.source_trace].filter(Boolean);
  const hasUnverified = traces.some((trace) => trace?.confidence && trace.confidence !== "verified");
  if (hasUnverified) {
    violations.push(`${route}: TouristTrip emitted from non-verified source_trace`);
  }
  return violations;
}

async function checkRouteIndexSync(pagesDir, routeIndexPath) {
  const violations = [];
  const files = (await readdir(path.join(ROOT, pagesDir))).filter((file) => file.endsWith(".json"));
  const index = JSON.parse(await readFile(path.join(ROOT, routeIndexPath), "utf8"));
  const fileSet = new Set(files);
  const indexedRoutes = index.routes ?? [];

  if (files.length !== indexedRoutes.length) {
    violations.push(
      `route-output-index.json out of sync: ${files.length} files on disk, ${indexedRoutes.length} routes indexed`
    );
  }

  for (const route of indexedRoutes) {
    const expectedFile = path.basename(route.schemaOutput ?? "");
    if (!expectedFile || !fileSet.has(expectedFile)) {
      violations.push(`route-output-index.json out of sync: missing schemaOutput file for ${route.route}`);
    }
  }

  return violations;
}

async function main() {
  const registryIds = new Set([
    ...(await loadRegistryIds()),
    ...(await loadPeopleIds()),
  ]);
  const files = (await readdir(path.join(ROOT, PAGES_DIR))).filter((file) => file.endsWith(".json"));
  let allViolations = [];
  // Collected once and reused by the T03 group contract below, so the 299 files
  // are read and parsed exactly once rather than twice.
  const artifacts = [];

  for (const file of files) {
    const raw = await readFile(path.join(ROOT, PAGES_DIR, file), "utf8");
    const source = JSON.parse(raw);
    const graph = source.json_ld;
    const route = source.route ?? file;

    allViolations.push(
      ...checkNoMissingIds(graph, route),
      ...checkNoDuplicateSingletons(graph, route),
      ...checkNoZeroRatings(graph, route),
      ...checkNoOrganizationRating(graph, route),
      ...checkDanglingReferences(graph, route, registryIds),
      ...checkOrganizationIdentity(graph, route),
      ...checkTouristTripConfidence(source, route)
    );

    artifacts.push({ route, nodes: Array.isArray(graph?.["@graph"]) ? graph["@graph"] : [] });
  }

  allViolations.push(...(await checkRouteIndexSync(PAGES_DIR, ROUTE_INDEX_PATH)));

  const contract = JSON.parse(await readFile(path.join(ROOT, SCHEMA_GROUPS_PATH), "utf8"));
  const groupResult = validateArtifacts({ artifacts, contract });
  allViolations.push(...groupResult.violations);

  // REVIEW lines never touch the exit code: an undeclared type means the contract
  // has not caught up with the generator, which is something to look at, not a
  // failure. Printed before the pass/fail branch so a green run still shows them.
  if (groupResult.reviews.length > 0) {
    console.log(`REVIEW: ${groupResult.reviews.length} undeclared type occurrence(s)`);
    groupResult.reviews.forEach((line) => console.log(`  ? ${line}`));
  }

  if (allViolations.length > 0) {
    console.log(`FAILED: ${allViolations.length} violation(s)`);
    allViolations.forEach((violation) => console.log(`  - ${violation}`));
    process.exit(1);
  }

  const groupNames = Object.keys(contract.groups);
  const enforced = groupNames.filter((name) => contract.groups[name].enforcement !== "not-enforced-here");
  const classified = groupResult.classified.reduce((sum, [, count]) => sum + count, 0);

  console.log(`OK: ${files.length} routes validated, 0 violations`);
  console.log(
    `OK: ${groupNames.length} groups in contract ` +
      `(${enforced.length} enforced here, ${groupNames.length - enforced.length} web-owned), ` +
      `${classified}/${files.length} routes classified`
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
