#!/usr/bin/env node
/**
 * Data-hygiene audit: turns "this repo feels messy" into numbers a reviewer can
 * check, and keeps the numbers from creeping back after a cleanup.
 *
 * What it reports (all measured from tracked files, never from docs):
 *   - every tracked file classified as source / contract / generated / snapshot /
 *     docs / state / schema / code / ci;
 *   - core 1-4 data files that no script reads (by basename or directory), so the
 *     "is this live?" question has a list instead of a guess;
 *   - path-like references in docs/ that resolve to nothing (a "Superseded" banner
 *     on a historical document excludes it — history is allowed to be stale);
 *   - byte-identical duplicates, flagging the ones that are not just archive copies;
 *   - generated-output counts against `route-output-index.json`;
 *   - how many generated files carry a `generated_at` stamp and how many distinct
 *     values those are (more than a couple means the clock is leaking into git).
 *
 * Usage:
 *   node scripts/audit-data-hygiene.mjs             # summary, always exit 0
 *   node scripts/audit-data-hygiene.mjs --strict    # exit 1 on structural regressions only
 *   node scripts/audit-data-hygiene.mjs --write     # also write state/audits/data-hygiene.json
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const STRICT = args.has("--strict");
const WRITE = args.has("--write");

/** One stamp is healthy; a handful of distinct values means historical churn. */
const MAX_DISTINCT_STAMPS = 3;

const CORE_DIRS = [
  "1-knowledge-and-evidence-core",
  "2-product-and-commercial-core",
  "3-booking-and-journey-core",
  "4-operations-core",
];

/** Directories whose `*.source.json` files the renderer discovers by walking. */
const SOURCE_DIRS = [
  "1-knowledge-and-evidence-core/travel-guide",
  "1-knowledge-and-evidence-core/why-jvto",
  "1-knowledge-and-evidence-core/policies",
  "1-knowledge-and-evidence-core/markets",
  "1-knowledge-and-evidence-core/blog",
  "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages",
  "1-knowledge-and-evidence-core/destinations",
  "1-knowledge-and-evidence-core/contact",
  "1-knowledge-and-evidence-core/isic",
  "1-knowledge-and-evidence-core/tours",
  "1-knowledge-and-evidence-core/home",
];

const ROUTE_INDEX_PATH = "5-experience-engine/manifests/route-output-index.json";
const PAGES_DIR = "5-experience-engine/json-ld/pages";

function readText(relative) {
  try {
    return readFileSync(path.join(ROOT, relative), "utf8");
  } catch {
    return null;
  }
}

function readJson(relative, fallback = null) {
  const text = readText(relative);
  if (text === null) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

/** Tracked files via git; a plain walk keeps the script usable outside a checkout. */
function listTracked() {
  try {
    const out = execFileSync("git", ["-C", ROOT, "ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    return out.split("\0").filter(Boolean);
  } catch {
    const files = [];
    const walk = (relative) => {
      for (const entry of readdirSync(path.join(ROOT, relative), { withFileTypes: true })) {
        if (entry.name === ".git" || entry.name === "node_modules") continue;
        const child = path.posix.join(relative, entry.name);
        if (entry.isDirectory()) walk(child);
        else files.push(child);
      }
    };
    for (const entry of readdirSync(ROOT, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === ".git" || entry.name === "node_modules") continue;
      walk(entry.name);
    }
    return files;
  }
}

function classify(relative) {
  if (relative.startsWith("archive/")) return "snapshot";
  if (relative.startsWith("5-experience-engine/")) return "generated";
  if (relative.startsWith("docs/")) return "docs";
  if (relative.startsWith("state/")) return "state";
  if (relative.startsWith("schemas/")) return "schema";
  if (relative.startsWith("scripts/")) return "code";
  if (relative.startsWith(".github/")) return "ci";
  const core = CORE_DIRS.find((dir) => relative.startsWith(`${dir}/`));
  if (!core) return "other";
  if (!relative.endsWith(".json")) return "source-doc";
  if (relative.endsWith(".source.json") && SOURCE_DIRS.some((dir) => relative.startsWith(`${dir}/`))) return "source";
  if (/\.(product-contract|pricing|itinerary|channel-availability)\.json$/.test(relative)) return "contract";
  return "data";
}

function sha256(relative) {
  return createHash("sha256").update(readFileSync(path.join(ROOT, relative))).digest("hex");
}

function sizeOf(relative) {
  try {
    return statSync(path.join(ROOT, relative)).size;
  } catch {
    return 0;
  }
}

/** Script/typescript text that could hold a reader for a data file. */
function readerCorpus(tracked) {
  const chunks = [];
  for (const relative of tracked) {
    if (!/\.(mjs|js|cjs|ts|yml|yaml)$/.test(relative)) continue;
    if (relative.startsWith("archive/")) continue;
    const text = readText(relative);
    if (text) chunks.push(text);
  }
  const pkg = readText("package.json");
  if (pkg) chunks.push(pkg);
  return chunks.join("\n");
}

/** Path-like inline code references that no longer resolve. */
function brokenDocRefs(tracked) {
  const broken = [];
  let checked = 0;
  let superseded = 0;
  for (const relative of tracked.filter((file) => file.startsWith("docs/") && file.endsWith(".md"))) {
    const text = readText(relative) ?? "";
    const head = text.split("\n").slice(0, 6).join("\n");
    if (/^>\s*(?:\*\*)?Superseded/m.test(head)) {
      superseded++;
      continue;
    }
    for (const token of new Set((text.match(/`([A-Za-z0-9._/-]+)`/g) ?? []).map((value) => value.slice(1, -1)))) {
      if (!token.includes("/") || token.startsWith("/")) continue;
      if (/[*{}<>]/.test(token)) continue;
      if (!/\.(json|md|mjs|yml|yaml|ts|tsx|csv|docx)$/.test(token)) continue;
      checked++;
      const atRoot = (() => { try { statSync(path.join(ROOT, token)); return true; } catch { return false; } })();
      const beside = (() => { try { statSync(path.join(ROOT, path.posix.dirname(relative), token)); return true; } catch { return false; } })();
      if (!atRoot && !beside) broken.push({ doc: relative, ref: token });
    }
  }
  return { checked, superseded, broken };
}

function duplicates(tracked) {
  const byHash = new Map();
  for (const relative of tracked) {
    try {
      const hash = sha256(relative);
      const bucket = byHash.get(hash) ?? [];
      bucket.push(relative);
      byHash.set(hash, bucket);
    } catch {
      // Unreadable file (permissions, a link) cannot be audited; skip it.
    }
  }
  const groups = [];
  for (const [hash, files] of byHash) {
    if (files.length < 2) continue;
    if (sizeOf(files[0]) < MIN_DUPLICATE_BYTES) continue;
    groups.push({
      hash,
      sizeKB: Math.round(sizeOf(files[0]) / 1024),
      files,
      archiveOnly: files.every((file) => file.startsWith("archive/")),
    });
  }
  return groups.sort((a, b) => b.sizeKB * b.files.length - a.sizeKB * a.files.length);
}

/**
 * Outputs owned by generators that no longer run: booking sync is disabled by owner
 * decision (state/goals.json: booking-sync-disabled) and the analytics/quotation
 * bundles were retired with it. They keep whatever stamp they were written with,
 * so counting them would report clock leakage that no live renderer can produce.
 */
const DORMANT_OUTPUTS = [
  "5-experience-engine/analytics/",
  "5-experience-engine/guest-portal/",
  "5-experience-engine/email-templates/",
  "5-experience-engine/quotation-and-invoice/",
  "5-experience-engine/knowledge-feed/customer-portal-",
  // Template bundles written once by the retired CMS pipeline, never re-rendered.
  "5-experience-engine/whatsapp-messages/",
];

/** A duplicate below this size is booby-trap data (`{}`, `[]`): not worth reporting. */
const MIN_DUPLICATE_BYTES = 200;

function stampReport(tracked) {
  const generated = tracked.filter((file) => file.startsWith("5-experience-engine/") && file.endsWith(".json"));
  const values = new Map();
  let dormant = 0;
  let active = 0;
  for (const relative of generated) {
    if (DORMANT_OUTPUTS.some((prefix) => relative.startsWith(prefix))) {
      dormant++;
      continue;
    }
    active++;
    const text = readText(relative) ?? "";
    const match = text.match(/"generated_at"\s*:\s*"([^"]+)"/);
    if (match) values.set(match[1], (values.get(match[1]) ?? 0) + 1);
  }
  return { files: generated.length, active, dormant, stamped: [...values.values()].reduce((sum, count) => sum + count, 0), distinct: values.size };
}

const tracked = listTracked();
const corpus = readerCorpus(tracked);

const byClass = new Map();
const unread = [];
for (const relative of tracked) {
  const klass = classify(relative);
  byClass.set(klass, (byClass.get(klass) ?? 0) + 1);
  // Contracts are audited too: a channel-availability file nothing reads is exactly
  // the ambiguity this report exists to surface.
  if (klass !== "data" && klass !== "contract") continue;
  const base = path.posix.basename(relative);
  const dir = path.posix.dirname(relative);
  const shortDir = dir.split("/").slice(1).join("/");
  const hasReader = corpus.includes(base) || corpus.includes(dir) || (shortDir && corpus.includes(shortDir));
  if (!hasReader) unread.push(relative);
}

const docs = brokenDocRefs(tracked);
const dups = duplicates(tracked);
const stamps = stampReport(tracked);

const pageCount = (() => {
  try {
    return readdirSync(path.join(ROOT, PAGES_DIR)).filter((name) => name.endsWith(".json")).length;
  } catch {
    return 0;
  }
})();
const routeIndex = readJson(ROUTE_INDEX_PATH, { routes: [] });
const routeCount = Array.isArray(routeIndex.routes) ? routeIndex.routes.length : 0;

const report = {
  generated_at: new Date().toISOString(),
  tracked: tracked.length,
  classes: Object.fromEntries([...byClass.entries()].sort((a, b) => b[1] - a[1])),
  readers: {
    dataFiles: tracked.filter((file) => ["data", "contract"].includes(classify(file))).length,
    unread: unread.length,
    unreadFiles: unread,
  },
  docs: { files: tracked.filter((file) => file.startsWith("docs/") && file.endsWith(".md")).length, ...docs, brokenCount: docs.broken.length },
  duplicates: {
    groups: dups.length,
    // A group of live+archive copies is expected history; two live files with the
    // same bytes is the state that makes "which one do I edit?" ambiguous.
    liveDuplicateGroups: dups.filter((group) => group.files.filter((file) => !file.startsWith("archive/")).length > 1).length,
    wastedKB: dups.reduce((sum, group) => sum + group.sizeKB * (group.files.length - 1), 0),
  },
  outputs: { jsonLdPages: pageCount, routeIndexRoutes: routeCount, mismatch: pageCount !== routeCount },
  stamps: { ...stamps, healthy: stamps.distinct <= MAX_DISTINCT_STAMPS },
};

// --strict blocks only what is unambiguous and mechanically fixable: a manifest that
// disagrees with the files it describes, an output tree that no renderer can reproduce,
// or two live files with the same bytes. Unread data and stale doc references are
// reported but never blocking: deciding whether a file is "planned" or dead is an
// owner call, not an audit result.
const failures = [];
if (report.duplicates.liveDuplicateGroups > 0) failures.push(`${report.duplicates.liveDuplicateGroups} duplicate group(s) between live files`);
if (report.outputs.mismatch) failures.push(`${pageCount} json-ld pages vs ${routeCount} routes in route-output-index.json`);
if (!report.stamps.healthy) failures.push(`${report.stamps.distinct} distinct generated_at values across generated files`);

console.log(JSON.stringify(report, null, 2));
if (WRITE) {
  mkdirSync(path.join(ROOT, "state/audits"), { recursive: true });
  writeFileSync(path.join(ROOT, "state/audits/data-hygiene.json"), `${JSON.stringify(report, null, 2)}\n`);
}
if (failures.length) {
  console.error(`\nFAIL (${STRICT ? "strict" : "advisory"}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  if (STRICT) process.exitCode = 1;
}
