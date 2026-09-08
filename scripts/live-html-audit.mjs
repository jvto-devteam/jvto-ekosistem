#!/usr/bin/env node
/**
 * live-html-audit.mjs — audit the RENDERED page, node by node (T04, 2026-09-09).
 *
 * Usage:
 *   npm run audit:website-live
 *   node scripts/live-html-audit.mjs --base https://javavolcano-touroperator.com
 *   node scripts/live-html-audit.mjs --out-dir docs/website-audit/2026-09-09
 *   node scripts/live-html-audit.mjs --baseline docs/website-audit/2026-09-09/nodes.json
 *
 * Options:
 *   --base <url>        origin to fetch (default production)
 *   --out-dir <path>    where the three artifacts go (default docs/website-audit/<today>)
 *   --baseline <file>   a previous nodes.json; enables the drift section
 *   --concurrency <n>   parallel fetches (default 6)
 *   --limit <n>         first n routes only — spot checks, NEVER closure
 *   --fail-on-warn      REVIEW rows also fail the run
 *   --quiet             suppress per-route lines; failures still print
 *
 * Exit 0 clean · 1 findings or an unmeasurable run · 2 bad arguments.
 *
 * WHAT CHANGED, and why the previous version could not answer the question it
 * was asked. Measured at 32b54118, 2026-09-09:
 *
 *   - It measured JSON-LD with /"@type"\s*:\s*"([^"]+)"/g over the WHOLE
 *     document, then `new Set(...)`. Counts were erased, so one WebPage and two
 *     WebPage produced identical output; RSC flight-payload text counted as
 *     schema; and `"@type":["Organization",...]` matched zero times, hiding
 *     ekosistem's Organization node on every route behind a tidy type list.
 *   - Its route list was a CSV frozen on 2026-08-29 (296 rows). The live sitemap
 *     served 307 on 2026-09-09. It could not see a new route by construction.
 *   - It exited 0 unless the inventory file was missing. Every URL could return
 *     HTTP 0 and the run still wrote a full CSV and reported success.
 *
 * All three are the same failure: a measurement that did not happen, shaped
 * like a measurement that found nothing wrong.
 *
 * SCOPE, stated rather than discovered later:
 *   - Server-rendered HTML only. Anything hydrated in afterwards is invisible.
 *   - JSON-LD is parsed properly; the head tags are still regex-scraped, which
 *     is fine for what Next.js emits and is not an HTML parser.
 *   - It judges nodes against T03's contract. It does NOT check og:image,
 *     twitter:image, hreflang, robots or og:type. A green run says nothing
 *     about those.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  collectDanglingIds,
  collectNodes,
  extractJsonLdBlocks,
  indexById,
  nodeFingerprint,
} from "./lib/extract-jsonld-nodes.mjs";
import {
  checkGroupContract,
  countNodesByType,
  matchingGroups,
} from "./lib/validate-route-schema-contract.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONTRACT_PATH = path.join(ROOT, "5-experience-engine", "contracts", "schema-route-groups.json");
const TEMPLATE_MAP_PATH = path.join(ROOT, "docs", "website-audit", "2026-08-29", "template_ownership_map.csv");
const DEFAULT_BASE = "https://javavolcano-touroperator.com";
const TIMEOUT_MS = 20000;
const MAX_CONCURRENCY = 64;

// A run where a large share of fetches failed has measured nothing, and must not
// be readable as "nothing changed". The old script had no such floor: a total
// outage wrote 296 empty rows and exited 0.
const MAX_FETCH_FAILURE_RATE = 0.1;

// --------------------------------------------------------------- arguments

class UsageError extends Error {}

const wholeNumber = (min, max) => (n) =>
  Number.isInteger(n) && n >= min && (max === undefined || n <= max);

// Borrowed in shape from jvto-web's verify-live.mjs, including the reasons: a
// base carrying a path silently prefixed every target and reported the whole
// site as broken, and `new URL("localhost:3123")` parses with "localhost:" as
// the scheme, so the protocol test is load-bearing.
const bareOrigin = (v) => {
  let u;
  try {
    u = new URL(v);
  } catch {
    return false;
  }
  return (
    (u.protocol === "http:" || u.protocol === "https:") &&
    u.pathname === "/" &&
    u.search === "" &&
    u.hash === "" &&
    u.username === "" &&
    u.password === ""
  );
};

const normalizeBase = (v) => v.trim().replace(/\/+$/, "");

const FLAGS = {
  "--quiet": { boolean: true, key: "quiet" },
  "--fail-on-warn": { boolean: true, key: "failOnWarn" },
  "--base": { key: "base", coerce: normalizeBase, validate: bareOrigin, expected: "an http(s) origin with no path, query or fragment" },
  "--out-dir": { key: "outDir" },
  "--baseline": { key: "baseline" },
  "--concurrency": { key: "concurrency", coerce: Number, validate: wholeNumber(1, MAX_CONCURRENCY), expected: `a whole number from 1 to ${MAX_CONCURRENCY}` },
  "--limit": { key: "limit", coerce: Number, validate: wholeNumber(1), expected: "a whole number >= 1" },
};

function parseArgs(argv) {
  const opts = {
    base: DEFAULT_BASE,
    outDir: null,
    baseline: null,
    concurrency: 6,
    limit: 0,
    quiet: false,
    failOnWarn: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    // Object.hasOwn, not a bare lookup: FLAGS["toString"] resolves
    // Object.prototype.toString, which is truthy and has no `key`.
    const spec = Object.hasOwn(FLAGS, flag) ? FLAGS[flag] : undefined;
    if (!spec) throw new UsageError(`unknown argument: ${flag}`);
    if (spec.boolean) {
      opts[spec.key] = true;
      continue;
    }
    const raw = argv[i + 1];
    if (raw === undefined || raw === "" || raw.startsWith("--")) {
      throw new UsageError(`${flag} needs a value`);
    }
    i += 1;
    const parsed = spec.coerce ? spec.coerce(raw) : raw;
    if (spec.validate && !spec.validate(parsed)) {
      throw new UsageError(`${flag} must be ${spec.expected}, got ${JSON.stringify(raw)}`);
    }
    opts[spec.key] = parsed;
  }
  opts.base = normalizeBase(opts.base);
  if (!bareOrigin(opts.base)) {
    throw new UsageError(`--base must be an http(s) origin with no path, got ${JSON.stringify(opts.base)}`);
  }
  if (!opts.outDir) {
    opts.outDir = path.join(ROOT, "docs", "website-audit", today());
  }
  return opts;
}

// LOCAL date, not UTC. toISOString() names the directory by UTC day, so a run
// at 02:00 SEAST on 2026-09-09 wrote docs/website-audit/2026-09-08 — the one
// field a dated directory exists to get right. Measured 2026-09-09.
const today = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// ------------------------------------------------------------------- fetch

/**
 * `connection: close` is not tidiness. With keep-alive, undici holds sockets
 * open past the last response and Windows aborts the process at exit with
 * `!(handle->flags & UV_HANDLE_CLOSING)`, surfacing as exit 127 — an exit code
 * that means nothing to CI. jvto-web's verify-live.mjs carries the same header
 * and the same reason.
 */
const get = (url, init = {}) =>
  fetch(url, {
    ...init,
    redirect: "follow",
    headers: {
      "user-agent": "jvto-audit-website-live",
      connection: "close",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      ...(init.headers ?? {}),
    },
  });

async function fetchPage(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await get(url, { signal: controller.signal });
    return { status: response.status, finalUrl: response.url, text: await response.text() };
  } catch (error) {
    return {
      status: 0,
      finalUrl: url,
      text: "",
      fetchError: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function loadRoutes(base) {
  // fetch() REJECTS on a network-level failure rather than returning a non-ok
  // response, and an unguarded rejection here reached the generic catch as a
  // raw TypeError: exit 1 plus a stack trace, i.e. "the site failed its checks"
  // when the truth was "the site was never reached". Measured 2026-09-09 against
  // a dead origin while probing this script's own failure paths.
  let response;
  try {
    response = await get(`${base}/sitemap.xml`);
  } catch (error) {
    throw new UsageError(
      `sitemap fetch failed at ${base}/sitemap.xml: ${error?.cause?.message ?? error.message}`,
    );
  }
  if (!response.ok) {
    throw new UsageError(`sitemap fetch failed: HTTP ${response.status} at ${base}/sitemap.xml`);
  }
  const xml = await response.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (locs.length === 0) {
    // A sitemap that parses to nothing would report zero failures and read as a
    // pass — the same silent-zero this whole rewrite exists to remove.
    throw new UsageError("sitemap contained zero <loc> entries — refusing to report a pass");
  }
  return locs;
}

// -------------------------------------------------------------- head tags

const decode = (value) =>
  String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x2F;/g, "/")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();

const stripTags = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const extractTitle = (html) => {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return decode(stripTags(m ? m[1] : ""));
};

const extractMeta = (html, nameOrProp) => {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${nameOrProp}["'][^>]*content=["']([^"']*)["']`, "i");
  const alt = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${nameOrProp}["']`, "i");
  const m = re.exec(html) ?? alt.exec(html);
  return m ? decode(m[1]) : "";
};

const extractCanonical = (html) => {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  return m ? decode(m[1]) : "";
};

const extractH1 = (html) => {
  const matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  return {
    count: matches.length,
    text: matches.map((m) => decode(stripTags(m[1]))).filter(Boolean).join(" | "),
  };
};

// ---------------------------------------------------------- template map

function readCsvRows(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const header = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const values = line.split(",");
    return Object.fromEntries(header.map((key, i) => [key, values[i] ?? ""]));
  });
}

const splitPath = (pathname) => String(pathname ?? "").trim().split("/").filter(Boolean);

function resolveTemplateFile(rows, pathname) {
  const segments = splitPath(pathname);
  const match = rows.find((row) => {
    const pattern = splitPath(row.url_pattern);
    if (pattern.length !== segments.length) return false;
    return pattern.every((seg, i) =>
      seg.startsWith("{") && seg.endsWith("}") ? segments[i].length > 0 : seg === segments[i],
    );
  });
  return match?.template_file ?? "";
}

// ------------------------------------------------------------------ audit

/**
 * The group's spec, re-scoped from the artifact to the rendered page.
 *
 * THIS IS THE STEP THAT MAKES THE CONTRACT APPLICABLE HERE AT ALL. T03 asserts
 * against 5-experience-engine/json-ld/pages/*.schema-output.json, and its note 6
 * says so in as many words: "SCOPE IS THE ARTIFACT, NOT THE RENDERED PAGE ...
 * Enforcing them against the live page belongs to T04."
 *
 * So `forbiddenTypes: ["WebSite","BreadcrumbList"]` does not mean the live page
 * must not carry those. It means the ekosistem ARTIFACT must not, because
 * jvto-web injects them via PageJsonLdCombined at render time — which is why
 * every one of those groups lists the same two names under webAssembledTypes.
 *
 * Measured 2026-09-09: passing the raw spec through failed 6 of the first 8
 * routes with FORBIDDEN_TYPE_PRESENT on exactly the types the contract records
 * as web-assembled. Every one of those was this script's error, not the site's.
 *
 * The derivation, therefore:
 *   forbidden  MINUS web-assembled   — the web layer is supposed to add these
 *   optional   PLUS  web-assembled   — so they are not reported as UNKNOWN_TYPE
 *   required, singleton              — unchanged; artifact nodes must still be
 *                                      present, and one WebSite is still one
 *
 * A type that is forbidden and NOT web-assembled stays forbidden: FAQPage on a
 * review permalink is still a real finding.
 */
function liveScopedSpec(spec) {
  if (!spec) return spec;
  const assembled = new Set(spec.webAssembledTypes?.types ?? []);
  if (assembled.size === 0) return spec;
  return {
    ...spec,
    forbiddenTypes: (spec.forbiddenTypes ?? []).filter((type) => !assembled.has(type)),
    optionalTypes: [...new Set([...(spec.optionalTypes ?? []), ...assembled])],
  };
}

/**
 * One URL, measured and judged.
 *
 * contractStatus is the OUTPUT field the backlog names; the contract's own
 * input field is `enforcement`. NOT_ENFORCED is not a pass and not a failure —
 * it is the two groups (`entity`, `destinations/detail`) whose reason strings
 * hand them to T04 by name. They are measured and reported; filling their
 * contracts from one live run would reproduce the very defect this task fixes.
 */
function auditPage({ url, pathname, html, status, fetchError, contract, templateRows }) {
  const { blocks, parseErrors } = extractJsonLdBlocks(html);
  const nodes = collectNodes(blocks);
  const { byId, duplicateIds, nodesWithoutId } = indexById(nodes);
  const origin = new URL(url).origin;
  const danglingInternalIds = collectDanglingIds(nodes, { origin, pageUrl: url });
  const typeCounts = Object.fromEntries(
    [...countNodesByType(nodes).entries()].sort(([a], [b]) => a.localeCompare(b)),
  );

  const rules = contract?.classification?.rules ?? [];
  const groups = contract?.groups ?? {};
  const matches = matchingGroups(pathname, rules);
  const group = matches[0] ?? "";
  const spec = liveScopedSpec(groups[group]);

  const violations = [];
  let reviews = [];
  let contractStatus;
  if (status !== 200) {
    contractStatus = "UNREACHABLE";
    violations.push(`${pathname} [-] HTTP_${status}: expected 200, actual ${status}${fetchError ? ` (${fetchError})` : ""}`);
  } else if (matches.length === 0) {
    contractStatus = "UNCLASSIFIED";
    violations.push(`${pathname} [-] UNCLASSIFIED_ROUTE: expected exactly 1 matching group, actual 0`);
  } else {
    if (matches.length > 1) {
      violations.push(`${pathname} [-] AMBIGUOUS_CLASSIFICATION: expected exactly 1 matching group, actual ${matches.length} (${matches.join(", ")})`);
    }
    const result = checkGroupContract({ route: pathname, group, spec, nodes });
    violations.push(...result.violations);
    reviews = result.reviews;

    for (const id of duplicateIds) {
      violations.push(`${pathname} [${group}] DUPLICATE_ID: expected each @id once, actual ${byId.get(id).length} nodes at ${id}`);
    }
    for (const id of danglingInternalIds) {
      violations.push(`${pathname} [${group}] DANGLING_INTERNAL_ID: expected ${id} to be defined on this page, actual no node defines it`);
    }
    for (const error of parseErrors) {
      violations.push(`${pathname} [${group}] JSONLD_PARSE_ERROR: expected valid JSON in block ${error.blockIndex}, actual ${error.message}`);
    }

    // A not-enforced group skips the TYPE contract — checkGroupContract returns
    // early for it — but not the structural checks. A duplicate @id, a dangling
    // internal reference and a block that will not parse are broken regardless
    // of whether anyone has written that group's type list yet, and backlog §8
    // names one of them as a program stopping condition in so many words:
    // "/entity tidak mempunyai dangling global reference". So NOT_ENFORCED means
    // "no type contract to judge", never "not checked at all".
    if (spec?.enforcement === "not-enforced-here") {
      contractStatus = violations.length > 0 ? "FAIL" : "NOT_ENFORCED";
    } else if (violations.length > 0) {
      contractStatus = "FAIL";
    } else if (result.reviews.length > 0) {
      contractStatus = "REVIEW";
    } else {
      contractStatus = "PASS";
    }
  }

  return {
    url,
    pathname,
    group,
    templateFile: resolveTemplateFile(templateRows, pathname),
    httpStatus: status,
    jsonLd: {
      blockCount: blocks.length,
      nodeCount: nodes.length,
      nodesWithoutId,
      typeCounts,
      duplicateIds,
      danglingInternalIds,
      parseErrors,
    },
    // Per @id, so a report can say WHICH node moved rather than only that the
    // type list did. Backlog coding requirement.
    nodeFingerprints: Object.fromEntries(
      [...byId.entries()].map(([id, list]) => [id, list.map(nodeFingerprint)]),
    ),
    contractStatus,
    violations,
    reviews,
    head: {},
  };
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}

// ------------------------------------------------------------------ output

const toCsvRow = (values) =>
  values.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",");

const AUDIT_HEADER = [
  "url", "group", "template_file", "http_status", "final_url",
  "title", "meta_description", "canonical", "h1_count", "h1_text",
  "og_title", "og_description", "og_image", "twitter_card", "twitter_image",
  "json_ld_script_count", "json_ld_types", "json_ld_node_count", "json_ld_type_counts",
  "duplicate_ids", "dangling_internal_ids", "json_ld_parse_errors",
  "contract_status", "contract_violations", "fetch_error",
];

function auditCsvRow(record) {
  const { jsonLd: j, head: h } = record;
  return toCsvRow([
    record.pathname, record.group, record.templateFile, record.httpStatus, h.finalUrl,
    h.title, h.metaDescription, h.canonical, h.h1Count, h.h1Text,
    h.ogTitle, h.ogDescription, h.ogImage, h.twitterCard, h.twitterImage,
    j.blockCount,
    Object.keys(j.typeCounts).join("; "),
    j.nodeCount,
    Object.entries(j.typeCounts).map(([t, n]) => `${t}:${n}`).join("; "),
    j.duplicateIds.join("; "),
    j.danglingInternalIds.join("; "),
    j.parseErrors.map((e) => `block ${e.blockIndex}: ${e.message}`).join(" | "),
    record.contractStatus,
    record.violations.join(" | "),
    h.fetchError,
  ]);
}

const SUMMARY_HEADER = [
  "group", "url_count", "ok_200", "non_200", "node_count_total", "node_count_min", "node_count_max",
  "routes_with_duplicate_ids", "routes_with_dangling_ids", "routes_with_parse_errors",
  "pass", "review", "fail", "not_enforced", "unclassified", "unreachable",
];

function buildSummary(records) {
  const byGroup = new Map();
  for (const record of records) {
    const key = record.group || "(unclassified)";
    if (!byGroup.has(key)) {
      byGroup.set(key, {
        group: key, url_count: 0, ok_200: 0, non_200: 0,
        node_count_total: 0, node_count_min: Infinity, node_count_max: 0,
        routes_with_duplicate_ids: 0, routes_with_dangling_ids: 0, routes_with_parse_errors: 0,
        pass: 0, review: 0, fail: 0, not_enforced: 0, unclassified: 0, unreachable: 0,
      });
    }
    const item = byGroup.get(key);
    item.url_count += 1;
    if (record.httpStatus === 200) item.ok_200 += 1;
    else item.non_200 += 1;
    item.node_count_total += record.jsonLd.nodeCount;
    item.node_count_min = Math.min(item.node_count_min, record.jsonLd.nodeCount);
    item.node_count_max = Math.max(item.node_count_max, record.jsonLd.nodeCount);
    if (record.jsonLd.duplicateIds.length > 0) item.routes_with_duplicate_ids += 1;
    if (record.jsonLd.danglingInternalIds.length > 0) item.routes_with_dangling_ids += 1;
    if (record.jsonLd.parseErrors.length > 0) item.routes_with_parse_errors += 1;
    const bucket = { PASS: "pass", REVIEW: "review", FAIL: "fail", NOT_ENFORCED: "not_enforced", UNCLASSIFIED: "unclassified", UNREACHABLE: "unreachable" }[record.contractStatus];
    if (bucket) item[bucket] += 1;
  }
  return [...byGroup.values()].map((item) => ({
    ...item,
    node_count_min: item.node_count_min === Infinity ? 0 : item.node_count_min,
  }));
}

/**
 * Drift against a previous nodes.json, per @id.
 *
 * Absent by design when --baseline is not passed. The 2026-08-29 CSV is NOT a
 * valid baseline for this script: 296 rows against today's sitemap, and a
 * `group` column that predates T03's 21 groups. Comparing across mismatched
 * populations produces a diff that looks precise and means nothing.
 */
function computeDrift(records, baselinePath) {
  const previous = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
  const before = new Map((previous.records ?? []).map((r) => [r.pathname, r]));
  const drift = [];
  for (const record of records) {
    const old = before.get(record.pathname);
    if (!old) {
      drift.push({ pathname: record.pathname, change: "ROUTE_ADDED" });
      continue;
    }
    if (old.jsonLd?.nodeCount !== record.jsonLd.nodeCount) {
      drift.push({ pathname: record.pathname, change: "NODE_COUNT", from: old.jsonLd?.nodeCount, to: record.jsonLd.nodeCount });
    }
    const oldPrints = old.nodeFingerprints ?? {};
    for (const [id, prints] of Object.entries(record.nodeFingerprints)) {
      const was = oldPrints[id];
      if (!was) drift.push({ pathname: record.pathname, change: "NODE_ADDED", id });
      else if (JSON.stringify(was) !== JSON.stringify(prints)) drift.push({ pathname: record.pathname, change: "NODE_CHANGED", id });
    }
    for (const id of Object.keys(oldPrints)) {
      if (!record.nodeFingerprints[id]) drift.push({ pathname: record.pathname, change: "NODE_REMOVED", id });
    }
  }
  for (const pathname of before.keys()) {
    if (!records.some((r) => r.pathname === pathname)) {
      drift.push({ pathname, change: "ROUTE_REMOVED" });
    }
  }
  return drift;
}

// -------------------------------------------------------------------- main

async function main(argv) {
  const opts = parseArgs(argv);

  if (!fs.existsSync(CONTRACT_PATH)) {
    throw new UsageError(`contract not found at ${CONTRACT_PATH}`);
  }
  const contract = JSON.parse(fs.readFileSync(CONTRACT_PATH, "utf8"));
  const templateRows = readCsvRows(TEMPLATE_MAP_PATH);

  let urls = await loadRoutes(opts.base);
  const total = urls.length;
  if (opts.limit > 0 && opts.limit < urls.length) {
    urls = urls.slice(0, opts.limit);
    console.warn(`--limit ${opts.limit} of ${total} routes: a spot check. Never close a finding with a limited run.`);
  }

  const started = new Date().toISOString();
  const records = await runPool(urls, opts.concurrency, async (url) => {
    const pathname = new URL(url).pathname.replace(/(.)\/$/, "$1");
    const page = await fetchPage(url);
    const html = page.text || "";
    const h1 = extractH1(html);
    const record = auditPage({
      url, pathname, html, status: page.status, fetchError: page.fetchError, contract, templateRows,
    });
    record.head = {
      finalUrl: page.finalUrl || url,
      title: extractTitle(html),
      metaDescription: extractMeta(html, "description"),
      canonical: extractCanonical(html),
      h1Count: h1.count,
      h1Text: h1.text,
      ogTitle: extractMeta(html, "og:title"),
      ogDescription: extractMeta(html, "og:description"),
      ogImage: extractMeta(html, "og:image"),
      twitterCard: extractMeta(html, "twitter:card"),
      twitterImage: extractMeta(html, "twitter:image"),
      fetchError: page.fetchError ?? "",
    };
    if (!opts.quiet) {
      const flag = record.contractStatus === "PASS" ? "PASS" : record.contractStatus;
      console.log(`${flag.padEnd(13)} ${pathname}  ${record.jsonLd.nodeCount} nodes`);
    }
    return record;
  });

  // A run that could not reach the site has measured nothing. Saying so is the
  // whole point: the previous version wrote a full CSV of empty rows and exited 0.
  const unreachable = records.filter((r) => r.httpStatus !== 200).length;
  const unmeasurable = unreachable / records.length > MAX_FETCH_FAILURE_RATE;

  fs.mkdirSync(opts.outDir, { recursive: true });
  const auditPath = path.join(opts.outDir, "live_html_url_audit.csv");
  const summaryPath = path.join(opts.outDir, "group_summary.csv");
  const nodesPath = path.join(opts.outDir, "nodes.json");

  fs.writeFileSync(auditPath, `${[AUDIT_HEADER.join(","), ...records.map(auditCsvRow)].join("\n")}\n`, "utf8");

  const summary = buildSummary(records);
  fs.writeFileSync(
    summaryPath,
    `${[SUMMARY_HEADER.join(","), ...summary.map((row) => toCsvRow(SUMMARY_HEADER.map((key) => row[key])))].join("\n")}\n`,
    "utf8",
  );

  const drift = opts.baseline ? computeDrift(records, opts.baseline) : null;
  fs.writeFileSync(
    nodesPath,
    `${JSON.stringify({ schemaVersion: "jvto/live-node-audit/v1", base: opts.base, started, finished: new Date().toISOString(), sitemapRoutes: total, audited: records.length, baseline: opts.baseline ?? null, drift, records }, null, 2)}\n`,
    "utf8",
  );

  const tally = records.reduce((acc, r) => ({ ...acc, [r.contractStatus]: (acc[r.contractStatus] ?? 0) + 1 }), {});
  const failures = records.filter((r) => r.contractStatus === "FAIL" || r.contractStatus === "UNCLASSIFIED" || r.contractStatus === "UNREACHABLE");
  const reviews = records.filter((r) => r.contractStatus === "REVIEW");

  for (const record of failures) {
    for (const line of record.violations) console.error(line);
  }

  console.log("");
  console.log(`${records.length} of ${total} sitemap route(s) audited against ${opts.base}`);
  console.log(Object.entries(tally).sort().map(([k, v]) => `${k} ${v}`).join(" · "));
  console.log(`wrote ${auditPath}`);
  console.log(`wrote ${summaryPath}`);
  console.log(`wrote ${nodesPath}${drift ? ` (${drift.length} drift entries vs ${opts.baseline})` : " (no baseline given, no drift section)"}`);
  if (reviews.length > 0 && !opts.failOnWarn) {
    console.log(`${reviews.length} route(s) REVIEW — undeclared types, not failures. --fail-on-warn makes them fail.`);
  }

  if (unmeasurable) {
    console.error(`\n${unreachable} of ${records.length} routes were unreachable — above the ${MAX_FETCH_FAILURE_RATE * 100}% floor. This run measured nothing; do not read it as no change.`);
    return 1;
  }
  if (failures.length > 0) return 1;
  if (opts.failOnWarn && reviews.length > 0) return 1;
  return 0;
}

main(process.argv.slice(2))
  .then((code) => {
    // process.exitCode, not process.exit(): exiting while sockets are still
    // closing aborts on Windows with exit 127 regardless of the result.
    process.exitCode = code;
  })
  .catch((error) => {
    if (error instanceof UsageError) {
      console.error(`${error.message} — refusing to run`);
      process.exitCode = 2;
      return;
    }
    console.error("[audit:website-live] failed");
    console.error(error);
    process.exitCode = 1;
  });
