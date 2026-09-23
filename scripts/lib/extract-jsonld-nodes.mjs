// Node-level JSON-LD extraction from rendered HTML (T04, 2026-09-09).
//
// SCOPE: this module reads RENDERED HTML, which is the half T03 deliberately
// does not judge. validate-route-schema-contract.mjs judges an ekosistem
// artifact; the live page carries additional nodes that jvto-web injects via
// PageJsonLdCombined. Nothing here reads the contract — the caller does that.
//
// PURE: no fs, no network, no process. Every function takes data and returns
// data. Same split the rest of scripts/lib already uses.
//
// WHY THIS REPLACES A REGEX. The audit this supersedes measured JSON-LD with
// one expression over the whole document:
//
//     /"@type"\s*:\s*"([^"]+)"/g   →   [...new Set(matches)]
//
// Three failures, all measured 2026-09-09 against scripts/live-html-audit.mjs
// at 32b54118:
//
//   1. It was never scoped to <script type="application/ld+json">, so any
//      "@type":"..." in the RSC flight payload counted as schema.
//   2. The Set erased counts. One WebPage and two WebPage produced byte-
//      identical output, which is the whole reason T04 exists.
//   3. `"@type":["Organization","TravelAgency","LocalBusiness"]` matched it
//      ZERO times — the `[` after the colon fails `"([^"]+)"`. That is
//      ekosistem's Organization node shape, so the most important node class on
//      every route was invisible while the audit reported a clean type list.
//
// (3) is the dangerous one and it is the reason this module parses instead of
// scraping: a measurement that silently returns nothing looks exactly like a
// measurement that found nothing wrong.

import { createHash } from "node:crypto";

/**
 * Every <script type="application/ld+json"> block, parsed.
 *
 * Attribute order and quote style are tolerated because both vary across
 * emitters; jvto-web's own validate-jsonld-schema.mjs requires exactly
 * `<script type="application/ld+json"` with one space and double quotes, which
 * happens to match what JsonLd.tsx emits today and would go quietly to zero
 * blocks the day it stops.
 *
 * A block that will not parse becomes a parseErrors entry. It never throws:
 * one malformed page must not end a 307-route sweep.
 *
 * Entity decoding is a SEPARATE second attempt, not a pre-pass. Running it
 * first would corrupt valid JSON whose string values legitimately contain
 * `&amp;`, so raw parse wins and decoding is only a fallback.
 */
export function extractJsonLdBlocks(html) {
  const blocks = [];
  const parseErrors = [];
  if (typeof html !== "string" || html === "") return { blocks, parseErrors };

  // [^>]* cannot express an attribute value containing ">". No JSON-LD script
  // tag in this codebase carries one; stated so the limit is known rather than
  // discovered.
  const scripts = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi);
  let index = -1;
  for (const match of scripts) {
    const attrs = match[1] ?? "";
    if (!/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
    index += 1;
    const raw = match[2] ?? "";
    const parsed = parseBlock(raw);
    if (parsed.ok) {
      blocks.push(parsed.value);
    } else {
      parseErrors.push({
        blockIndex: index,
        message: parsed.message,
        snippet: raw.trim().slice(0, 200),
      });
    }
  }
  return { blocks, parseErrors };
}

function parseBlock(raw) {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch (error) {
    try {
      return { ok: true, value: JSON.parse(decodeHtmlEntities(raw)) };
    } catch {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  }
}

/** HTML entity decoding, kept separate from schema normalization on purpose. */
export function decodeHtmlEntities(value) {
  return String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x2F;/g, "/")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/**
 * Top-level nodes across every block, flattened.
 *
 * Recursion is deliberately narrow: through arrays and through @graph, and
 * nowhere else. A node nested under `review` or `itemListElement` is part of
 * its parent, not a top-level node, and counting it as one would inflate every
 * singleton check.
 *
 * The backlog's own collectTopLevelNodes (line 343) returns `value["@graph"]`
 * unwalked, so a @graph holding an array or a nested @graph is never entered.
 * jvto-web's flattenNodes has the same gap plus one more: a top-level ARRAY
 * block hits its `typeof block === "object"` branch and is pushed whole as a
 * single bogus node. Both are handled here.
 *
 * Do NOT widen this to fix a missing definition: nested nodes still DEFINE
 * their @id, and collectDefinedIds() is the function that sees them. This one
 * answers "what nodes does the page present", not "what ids exist".
 */
export function collectNodes(blocks) {
  const out = [];
  for (const block of blocks ?? []) walk(block, out, 0);
  return out;
}

// Depth bound only guards against a self-referential structure reaching this
// module; JSON.parse cannot produce a cycle, so it is belt-and-braces.
function walk(value, out, depth) {
  if (depth > 32 || value === null || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, out, depth + 1);
    return;
  }
  const graph = value["@graph"];
  if (graph !== undefined) {
    walk(graph, out, depth + 1);
    // A wrapper carrying both @graph and its own @type is itself a node.
    if (value["@type"] !== undefined) out.push(value);
    return;
  }
  if (value["@type"] !== undefined) out.push(value);
}

/**
 * Nodes indexed by their FULL @id.
 *
 * T03's fragmentOf() keeps only the `#fragment`, and stores those in a Set —
 * so the artifact validator cannot see a duplicate @id at all, and cannot tell
 * `<origin>/#organization` from `<origin>/entity#organization`. Both distinctions
 * matter on a rendered page, where nodes from two repos are merged at render
 * time and a collision is the expected way that goes wrong.
 *
 * NESTED DUPLICATES COUNT TOO (T04_INDEXBYID_TOPLEVEL_ONLY_GAP, fixed
 * 2026-09-24). The top-level loop below only ever saw `nodes` from
 * collectNodes(), which stops at the top level on purpose (see collectNodes's
 * own doc — it feeds typeCounts and must not widen). That made a duplicate
 * @id invisible whenever one or both copies were nested, which is exactly
 * what /verify-jvto does with #dr-ahmad-irwandanu (defined once at top level
 * and again inside another node's property, both full definitions). A sweep
 * that only sees top-level nodes reports "duplicateIds: 0" for a page that
 * genuinely emits the same @id twice — the same failure shape as the dangling
 * check before collectDefinedIds() existed: silence that looks identical to a
 * clean result. collectNestedDefinitions() below walks the rest of the tree
 * with the SAME pointer rule as collectDefinedIds/collectReferences (an
 * object whose only keys are @id/@type is a reference, not a definition) and
 * adds real nested definitions into the same byId map, so duplicateIds now
 * reflects the whole document. This is additive only: it can add newly-found
 * duplicates, never remove a top-level one that was already counted.
 */
export function indexById(nodes) {
  const byId = new Map();
  let nodesWithoutId = 0;
  for (const node of nodes ?? []) {
    const id = node?.["@id"];
    if (typeof id !== "string" || id === "") {
      nodesWithoutId += 1;
      continue;
    }
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(node);
  }
  collectNestedDefinitions(nodes, byId);
  const duplicateIds = [...byId.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([id]) => id)
    .sort();
  return { byId, duplicateIds, nodesWithoutId };
}

// Walks BELOW the top-level nodes already indexed above, registering every
// nested full-node definition into the same byId map. Never visits a node's
// own root object (that pass already happened in indexById's own loop) —
// only descends into each top-level node's properties, exactly like
// collectReferences()/collectDefinedIds() do, so the three functions agree on
// what counts as "internal to this node" vs "a pointer to something else".
function collectNestedDefinitions(nodes, byId) {
  const seen = new Set();
  const visit = (value, depth) => {
    if (depth > 64 || value === null || typeof value !== "object") return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item, depth + 1);
      return;
    }
    if (seen.has(value)) return;
    seen.add(value);
    const keys = Object.keys(value);
    const id = value["@id"];
    const isPointer = typeof id === "string" && id !== "" && keys.every((k) => k === "@id" || k === "@type");
    if (isPointer) return;
    if (typeof id === "string" && id !== "") {
      if (!byId.has(id)) byId.set(id, []);
      byId.get(id).push(value);
    }
    for (const key of keys) visit(value[key], depth + 1);
  };
  for (const node of nodes ?? []) {
    if (node === null || typeof node !== "object") continue;
    for (const key of Object.keys(node)) {
      if (key === "@id" || key === "@type") continue;
      visit(node[key], 0);
    }
  }
}

/**
 * Every `{ "@id": ... }` reference reachable from these nodes.
 *
 * ONE DELIBERATE RULE CHANGE from validate-schema.mjs:checkDanglingReferences,
 * which treats an object as a reference only when
 * `keys.length === 1 && keys[0] === "@id"`. On the rendered page that test is
 * wrong: jvto-web's toOrganizationReference() emits `{"@type","@id"}`, so every
 * organization stub on every live route would be classified as a full node and
 * its target never checked. Here a reference is an object carrying @id with no
 * key outside {"@id","@type"}.
 *
 * Unlike collectNodes this walks the whole value tree — a dangling reference is
 * just as broken three levels down as at the top.
 */
export function collectReferences(nodes) {
  const refs = [];
  const seen = new Set();
  const visit = (value, depth) => {
    if (depth > 64 || value === null || typeof value !== "object") return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item, depth + 1);
      return;
    }
    if (seen.has(value)) return;
    seen.add(value);
    const keys = Object.keys(value);
    const id = value["@id"];
    if (typeof id === "string" && id !== "" && keys.every((k) => k === "@id" || k === "@type")) {
      refs.push(id);
      return;
    }
    for (const key of keys) visit(value[key], depth + 1);
  };
  // Node roots are the nodes' own properties, not the nodes themselves: a node
  // is a definition, not a reference to itself.
  for (const node of nodes ?? []) {
    if (node === null || typeof node !== "object") continue;
    for (const key of Object.keys(node)) {
      if (key === "@id" || key === "@type") continue;
      visit(node[key], 0);
    }
  }
  return refs;
}

/**
 * Internal references pointing at an @id no node on this page defines.
 *
 * ZERO EXEMPTIONS, on purpose. validate-schema.mjs carries three cross-route
 * carve-outs (an external-entity registry, crew ids, a hardcoded founder id,
 * and a PDP #webpage exemption) and its own comment says why: it reads one
 * ekosistem file in isolation, so nodes jvto-web merges in at render time only
 * LOOK dangling there. On the rendered page they are actually present, which
 * makes those carve-outs suppressors rather than corrections. Whatever this
 * reports on the first run is a measurement to record, not a reason to widen
 * the list.
 *
 * "Internal" IS NARROWER THAN "same origin", and the narrowing is load-bearing.
 * A reference is in scope only when its document part is this page itself or
 * the site root — `<origin>/#organization`, `<origin>/#website`. A reference to
 * `<origin>/why-jvto/our-team/anjas#person` is a CROSS-DOCUMENT reference: the
 * node is defined at that other URL and was never meant to appear here.
 *
 * Measured 2026-09-09: the first draft treated any same-origin id with a
 * fragment as internal and reported 17 dangling references on the homepage
 * alone — every crew member and every external organisation the page links to.
 * All 17 were this function's error. The backlog's own example dangling id is
 * `https://javavolcano-touroperator.com/#website`, a root-level fragment, and
 * §8's stopping condition says "global reference" for the same reason.
 *
 * A bare `https://example.org/thing` is an external entity and out of scope in
 * either reading.
 */
/**
 * Every `@id` this page DEFINES, at any depth — the mirror image of
 * collectReferences(), and deliberately built from the same reference rule.
 *
 * WHY THIS CANNOT REUSE collectNodes(). collectNodes() stops at the top level
 * on purpose: it feeds typeCounts, which the T03 contract judges, and counting
 * a nested AggregateRating or Review as a page-level node would move every
 * singleton and forbidden-type check. Definition lookup needs the opposite
 * reach. Keeping them separate is what lets the dangling check see the whole
 * document without disturbing the contract.
 *
 * THE DEFECT THIS FIXES (measured 2026-09-10). /why-jvto/reviews/62 defines
 * `#review-62` at Product.review — a full node, 8 keys — and references it from
 * WebPage.mainEntity. With `defined` built from top-level nodes only, that
 * definition was invisible and the page's own reference was reported dangling.
 * The same shape repeats on every review detail route, so the reported count
 * grew with each Google Maps sync: 233 phantom findings that no code change
 * could ever clear.
 *
 * TOP LEVEL AND NESTED ARE JUDGED DIFFERENTLY, on purpose. Every top-level node
 * registers its @id, exactly as before — including a bare `{"@type","@id"}`
 * stub, which collectNodes() hands over as a node and which the 2026-09-09
 * production numbers were measured against. Nested objects apply the reference
 * rule instead: an object whose only keys are @id/@type is a pointer, not a
 * definition, so it is skipped. Registering those would let every reference
 * resolve itself and the check would never fire again.
 *
 * The change is therefore purely additive — it can only remove dangling
 * findings, never invent one.
 */
export function collectDefinedIds(nodes) {
  const defined = new Set();
  const seen = new Set();
  const visit = (value, depth, isRoot) => {
    if (depth > 64 || value === null || typeof value !== "object") return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item, depth + 1, false);
      return;
    }
    if (seen.has(value)) return;
    seen.add(value);
    const keys = Object.keys(value);
    const id = value["@id"];
    const isPointer =
      !isRoot &&
      typeof id === "string" &&
      id !== "" &&
      keys.every((k) => k === "@id" || k === "@type");
    if (isPointer) return;
    if (typeof id === "string" && id !== "") defined.add(id);
    for (const key of keys) visit(value[key], depth + 1, false);
  };
  for (const node of nodes ?? []) visit(node, 0, true);
  return defined;
}

export function collectDanglingIds(nodes, { origin, pageUrl } = {}) {
  if (!origin) return [];
  const defined = collectDefinedIds(nodes);
  const trimSlash = (value) => value.replace(/\/+$/, "");
  const selfDocs = new Set([origin, `${origin}/`, trimSlash(pageUrl ?? origin), pageUrl ?? origin]);
  const dangling = new Set();
  for (const ref of collectReferences(nodes)) {
    const hash = ref.indexOf("#");
    if (hash === -1) continue;
    const doc = ref.slice(0, hash);
    if (!selfDocs.has(doc) && !selfDocs.has(trimSlash(doc))) continue;
    if (!defined.has(ref)) dangling.add(ref);
  }
  return [...dangling].sort();
}

/**
 * A stable hash of one node, so a report can say WHICH node changed rather than
 * only that the type list did.
 *
 * Object key order is not drift: keys are sorted before hashing. @type is
 * sorted too — it is the one array in schema.org whose order carries no
 * meaning. Every other array keeps its order, because in itemListElement,
 * itinerary and breadcrumb position IS the content, and sorting those would
 * hide a real reordering.
 */
export function nodeFingerprint(node) {
  return createHash("sha256").update(canonicalize(node)).digest("hex").slice(0, 16);
}

function canonicalize(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const keys = Object.keys(value).sort();
  const parts = keys.map((key) => {
    const raw = value[key];
    const normalized = key === "@type" && Array.isArray(raw) ? [...raw].sort() : raw;
    return `${JSON.stringify(key)}:${canonicalize(normalized)}`;
  });
  return `{${parts.join(",")}}`;
}
