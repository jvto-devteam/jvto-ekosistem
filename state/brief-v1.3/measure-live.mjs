// Measures the brief v1.3 findings (P01-P16) on the live site as distinguishing counts.
// Usage: node state/brief-v1.3/measure-live.mjs [outFile] [baseUrl]
// Counts are taken on visible HTML (script and style blocks removed).
import { createHash } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const out = process.argv[2] || "state/qa/brief-v1.3-before/measure.json";
const base = process.argv[3] || "https://javavolcano-touroperator.com";

const SCRIPT = new RegExp("<script[^>]*>[^]*?</script>", "gi");
const STYLE = new RegExp("<style[^>]*>[^]*?</style>", "gi");
const TAG = new RegExp("<[^>]+>", "g");
const WS = new RegExp("[ \\t\\r\\n]+", "g");

const checks = [
  ["P01", "/tours/from-surabaya/bromo-1d1n", "cash refund"],
  ["P01", "/travel-guide/weather-and-closures", "unused portion"],
  ["P01", "/policy/booking-payment-cancellation", "cash refund"],
  ["P02", "/tours/from-surabaya/bromo-1d1n", "curated accommodation"],
  ["P03", "/destinations/ijen-crater", "Do not descend"],
  ["P03", "/destinations/ijen-crater", "crater floor"],
  ["P04", "/tours", "one driver and one guide"],
  ["P05", "/", "moderate_to_strenuous"],
  ["P05", "/tours", "moderate_to_strenuous"],
  ["P05", "/tours/from-surabaya", "moderate_to_strenuous"],
  ["P05", "/tours/from-bali", "moderate_to_strenuous"],
  ["P06", "/travel-guide", "Rendered from ecosystem"],
  ["P06", "/travel-guide", "Official guide text"],
  ["P06", "/policy", "Official policy source"],
  ["P08", "/verify-jvto", "each holding"],
  ["P08", "/verify-jvto/history-artifacts", "each holding"],
  ["P09", "/policy", "four policy pages"],
  ["P09", "/travel-guide", "Last updated"],
  ["P09", "/isic/student-package", "since 2015"],
  ["P10", "/tours/from-surabaya/bromo-1d1n", "Six questions to ask any operator"],
  ["P14", "/isic/student-package", "No packages currently available"],
  ["P15", "/contact", "Request to Book"],
  ["P15", "/contact", "Book Your Adventure"],
  ["P16", "/why-jvto/reviews", "/why-jvto/reviews/83"],
  ["P16", "/verify-jvto", "href=\"/entity\""],
  ["LLMS", "/llms.txt", "Plan B"],
  ["LLMS", "/llms.txt", "/verify-jvto/legal"],
  ["LLMS", "/llms.txt", "/verify-jvto/police-safety"],
  ["LLMS", "/llms.txt", "Innova"],
  ["LLMS", "/llms.txt", "Lifetime Package Credit"],
  ["CONTROL", "/why-jvto/our-story", null],
];

const cache = new Map();
async function get(path) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(base + path, { headers: { "user-agent": "brief-v1.3-measure" } });
  const raw = await res.text();
  const noScript = raw.replace(SCRIPT, " ").replace(STYLE, " ");
  const text = noScript.replace(TAG, " ").replace(WS, " ");
  const v = { status: res.status, noScript, text };
  cache.set(path, v);
  return v;
}

function count(hay, needle) {
  let n = 0;
  let i = hay.indexOf(needle);
  while (i !== -1) {
    n += 1;
    i = hay.indexOf(needle, i + needle.length);
  }
  return n;
}

const rows = [];
for (const [id, path, needle] of checks) {
  const page = await get(path);
  if (needle === null) {
    rows.push({ id, path, status: page.status, textSha256: createHash("sha256").update(page.text).digest("hex"), words: page.text.split(" ").length });
    continue;
  }
  const hay = needle.includes("href=") || needle.startsWith("/") ? page.noScript : page.text;
  rows.push({ id, path, needle, status: page.status, count: count(hay, needle) });
}

const result = { measuredAt: new Date().toISOString(), base, rows };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
for (const r of rows) console.log([r.id, r.status, r.path, r.needle ?? "(control)", r.count ?? r.textSha256.slice(0, 12)].join(" | "));
