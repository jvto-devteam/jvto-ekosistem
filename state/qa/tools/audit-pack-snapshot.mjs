#!/usr/bin/env node
/**
 * T00 (audit pack 2026-12-08): production "before/after" snapshot.
 *
 * For each URL in the audit set, fetch production (no redirect follow) and record:
 * status, location, canonical, h1, <title>, word count of <main>, JSON-LD node
 * count per @type, number of <a href> to /tours/*, and presence of three markers.
 *
 * Usage:
 *   node state/qa/tools/audit-pack-snapshot.mjs [--base=https://javavolcano-touroperator.com] [--out=<file>]
 * Zero dependencies; the parser is exported for scripts/test/audit-pack-snapshot.test.mjs.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MARKERS = ["Six questions", "Tourist Police-Led", "1102230032918"];

const HUBS = ["/", "/tours", "/destinations", "/travel-guide", "/policy", "/verify-jvto", "/why-jvto"];
const DESTINATIONS = ["ijen-crater", "mount-bromo", "tumpak-sewu-waterfall", "madakaripura-waterfall", "papuma-beach"].map((s) => `/destinations/${s}`);
const GUIDES = [
  "best-time-to-visit", "booking-information", "faq", "ijen-health-screening", "mount-bromo-logistics",
  "packing-and-fitness", "police-escort-for-groups", "rijik-monthly-closure", "safety-on-tours",
  "tumpak-sewu-logistics", "weather-and-closures",
].map((s) => `/travel-guide/${s}`);
const POLICIES = ["booking-payment-cancellation", "image-license", "inclusions-exclusions", "privacy"].map((s) => `/policy/${s}`);
const VERIFY = ["history-artifacts", "legal", "police-safety", "press-recognition"].map((s) => `/verify-jvto/${s}`);
const WHY = ["community-standards", "our-story", "our-team", "the-jvto-difference"].map((s) => `/why-jvto/${s}`);
const REVIEWS = ["/why-jvto/reviews", "/why-jvto/reviews/page/1", "/why-jvto/reviews/page/2", "/why-jvto/reviews/page/24", "/why-jvto/reviews/63", "/why-jvto/reviews/106"];
const CREW = ["anjas", "boy", "fauzi", "fredi", "gufron", "holili", "joyo", "kiki", "rendi", "taufik", "yandi"].map((s) => `/why-jvto/our-team/${s}`);
const PDP = [
  "from-bali/bromo-ijen-3d2n", "from-bali/ijen-bromo-madakaripura-3d2n", "from-bali/ijen-papuma-tumpak-sewu-bromo-4d3n",
  "from-bali/ijen-papuma-tumpak-sewu-bromo-5d4n", "from-surabaya/bromo-1d1n", "from-surabaya/bromo-2d1n",
  "from-surabaya/bromo-madakaripura-ijen-3d2n", "from-surabaya/ijen-2d1n", "from-surabaya/ijen-bromo-madakaripura-3d2n",
  "from-surabaya/ijen-bromo-madakaripura-4d3n", "from-surabaya/ijen-bromo-madakaripura-malang-5d4n",
  "from-surabaya/ijen-papuma-tumpak-sewu-bromo-4d3n", "from-surabaya/ijen-papuma-tumpak-sewu-bromo-5d4n",
  "from-surabaya/ijen-papuma-tumpak-sewu-bromo-malang-6d5n", "from-surabaya/taman-safari-prigen-bromo-madakaripura-3d2n",
  "from-surabaya/tumpak-sewu-bromo-3d2n", "from-surabaya/tumpak-sewu-bromo-ijen-4d3n",
].map((s) => `/tours/${s}`);
/** WS-9 legacy paths (redirect targets measured before and after). */
const REDIRECTS = [
  "/policy/return", "/policy/booking-cancellation", "/destinations/madakaripura", "/public/destinations/mount-ijen",
  "/why-jvto/trust", "/why-jvto/entity", "/tours/from-surabaya/2d1n", "/experiences/bromo",
  "/travel-guide/bromo-vs-ijen-comparison", "/travel-guide/finish-in-bali",
];

export const AUDIT_URLS = [...HUBS, "/tours/from-bali", "/tours/from-surabaya", ...DESTINATIONS, ...GUIDES, ...POLICIES, ...VERIFY, ...WHY, ...REVIEWS, ...CREW, ...PDP, ...REDIRECTS];

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
const stripTags = (s) => decode(s.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function countTypes(node, acc) {
  if (Array.isArray(node)) { for (const n of node) countTypes(n, acc); return; }
  if (!node || typeof node !== "object") return;
  const t = node["@type"];
  if (t) for (const one of Array.isArray(t) ? t : [t]) acc[one] = (acc[one] || 0) + 1;
  for (const v of Object.values(node)) if (v && typeof v === "object") countTypes(v, acc);
}

/** Pure parser: HTML string → snapshot fields (no status/location). */
export function parseHtml(html) {
  const canonical = /<link[^>]+rel="canonical"[^>]*href="([^"]+)"/i.exec(html)?.[1] ?? /<link[^>]+href="([^"]+)"[^>]*rel="canonical"/i.exec(html)?.[1] ?? null;
  const titleRaw = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  const h1Raw = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1];
  const mainRaw = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html)?.[1] ?? "";
  const mainText = stripTags(mainRaw);
  const jsonLdTypes = {};
  for (const m of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { countTypes(JSON.parse(m[1]), jsonLdTypes); } catch { jsonLdTypes.__parseError = (jsonLdTypes.__parseError || 0) + 1; }
  }
  const tourLinks = [...html.matchAll(/<a\b[^>]*href="(?:https:\/\/javavolcano-touroperator\.com)?(\/tours\/[^"#?]*)/gi)].length;
  const visible = stripTags(html);
  const markers = Object.fromEntries(MARKERS.map((m) => [m, visible.includes(m)]));
  return {
    canonical,
    title: titleRaw ? stripTags(titleRaw) : null,
    h1: h1Raw ? stripTags(h1Raw) : null,
    mainWords: mainText ? mainText.split(" ").length : 0,
    jsonLdTypes,
    tourLinks,
    markers,
  };
}

async function snapOne(base, route, fetchImpl) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const res = await fetchImpl(base + route, { redirect: "manual", headers: { "user-agent": "jvto-audit-snapshot/1.0" } });
      const row = { route, status: res.status, location: res.headers.get("location") };
      if (res.status === 200) Object.assign(row, parseHtml(await res.text()));
      return row;
    } catch (err) {
      if (attempt === 2) return { route, status: null, error: String(err?.message ?? err) };
    }
  }
}

export async function snapshot({ base, urls = AUDIT_URLS, fetchImpl = fetch, concurrency = 4 }) {
  const out = new Array(urls.length);
  let next = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (next < urls.length) { const i = next++; out[i] = await snapOne(base, urls[i], fetchImpl); }
  }));
  return out;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
  const base = arg("base", "https://javavolcano-touroperator.com");
  const outFile = arg("out", "state/qa/audit-pack-2026-12-08-before.json");
  const rows = await snapshot({ base });
  const doc = { measuredAt: new Date().toISOString(), base, urlCount: rows.length, nullStatus: rows.filter((r) => r.status === null).length, rows };
  writeFileSync(outFile, JSON.stringify(doc, null, 2) + "\n");
  console.log(`${outFile}: ${rows.length} urls, ${doc.nullStatus} null status`);
  if (doc.nullStatus) process.exitCode = 1;
}
