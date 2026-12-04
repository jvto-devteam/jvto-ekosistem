import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PAGES = path.join(root, "5-experience-engine/json-ld/pages");
const graphOf = (file) => JSON.parse(readFileSync(path.join(PAGES, file), "utf8")).json_ld["@graph"];

// Size of a page's own JSON-LD, without the Organization node (jvto-web renders it in full on the homepage only and as a
// stub elsewhere). Measured 2026-10-14 after the evidence-weaving work, +5% headroom. A page that grows past its budget
// must either pay for itself (define once and reference by @id) or have its budget raised here, on purpose.
const BUDGETS = {
  "home.schema-output.json": 13600, // raised 2026-10-22 from 12200 on purpose: contactPoint, and each of the 17 catalogue items carries its duration as a Product property (measured 12946, +5%)
  "why-jvto__our-team.schema-output.json": 10400, // 8700 -> 10400 on purpose 2026-10-23: page layer + hashed document citations (measured 9903, +5%)
  "why-jvto__our-team__anjas.schema-output.json": 17900, // 16400 -> 17900 on purpose 2026-11-09: new synced guest reviews naming Anjas plus the operational profile (measured 17046, +5%); 15400 -> 16400 on purpose 2026-10-22: each guest review is a Review node that names the Person (itemReviewed) instead of nesting under Person.review (measured 15625, +5%)
  "why-jvto__our-team__fredi.schema-output.json": 45800, // 40800 -> 45800 on purpose 2026-11-16: Google review sync grew it to 43611 (measured, +5%); raised 2026-10-22: reviews name their Person (itemReviewed) instead of nesting under Person.review
  "travel-guide__ijen-health-screening.schema-output.json": 55900, // 15600 -> 55900 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 53173, +5%); raised 2026-10-22: the page cites the hashed documents it talks about (SIP, SE.1658, printed health certificate); raised 2026-11-26 (14826 bytes +5%): it now cites all seven dated incident reports and the Ministry of Forestry portal, moved here with the two consolidated Ijen blog posts (whose own graphs are gone)
  // Tour pages: measured 2026-10-22 after the per-person unit price joined every Offer (+~1.3 KB), +5% headroom, rounded up to 100 B.
  "tours__from-bali__bromo-ijen-3d2n.schema-output.json": 82000, // 76700 -> 82000 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 78082, +5%); 23300 -> 76700 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 72966, +5%); 21800 -> 23300 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 22161, +5%); 19600 -> 21800 on purpose 2026-10-23: page layer + hashed document citations (measured 20718, +5%)
  "tours__from-bali__ijen-bromo-madakaripura-3d2n.schema-output.json": 39100, // 18400 -> 39100 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 37217, +5%); 17000 -> 18400 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 17449, +5%); 14200 -> 17000 on purpose 2026-10-23: page layer + hashed document citations (measured 16117, +5%)
  "tours__from-bali__ijen-papuma-tumpak-sewu-bromo-4d3n.schema-output.json": 63000, // 59600 -> 63000 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 59993, +5%); 22900 -> 59600 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 56693, +5%); 21500 -> 22900 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 21798, +5%); 18900 -> 21500 on purpose 2026-10-23: page layer + hashed document citations (measured 20468, +5%)
  "tours__from-bali__ijen-papuma-tumpak-sewu-bromo-5d4n.schema-output.json": 59900, // 56700 -> 59900 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 57024, +5%); 22400 -> 56700 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 53936, +5%); 21000 -> 22400 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 21294, +5%); 18200 -> 21000 on purpose 2026-10-23: page layer + hashed document citations (measured 19932, +5%)
  "tours__from-surabaya__bromo-1d1n.schema-output.json": 11300, // 10100 -> 11300 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 10748, +5%); 8600 -> 10100 on purpose 2026-10-23: page layer + hashed document citations (measured 9571, +5%)
  "tours__from-surabaya__bromo-2d1n.schema-output.json": 13000, // 11900 -> 13000 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 12369, +5%); 10300 -> 11900 on purpose 2026-10-23: page layer + hashed document citations (measured 11278, +5%)
  "tours__from-surabaya__bromo-madakaripura-ijen-3d2n.schema-output.json": 185400, // 174100 -> 185400 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 176510, +5%); 36000 -> 174100 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 165798, +5%); 33900 -> 36000 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 34254, +5%)
  "tours__from-surabaya__ijen-2d1n.schema-output.json": 15800, // 14100 -> 15800 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 15035, +5%); 11500 -> 14100 on purpose 2026-10-23: page layer + hashed document citations (measured 13387, +5%)
  "tours__from-surabaya__ijen-bromo-madakaripura-3d2n.schema-output.json": 225000, // 209400 -> 225000 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 214201, +5%); 40000 -> 209400 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 199428, +5%); 37900 -> 40000 on purpose 2026-11-26: each itinerary stop names its destination pillar entity (containedInPlace #attraction, P1-GRAPH-IDS) (measured 38040, +5%)
  "tours__from-surabaya__ijen-bromo-madakaripura-4d3n.schema-output.json": 47600, // 34800 -> 47600 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 45311, +5%); 32600 -> 34800 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 33129, +5%)
  "tours__from-surabaya__ijen-bromo-madakaripura-malang-5d4n.schema-output.json": 22300, // 20900 -> 22300 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 21234, +5%); 18100 -> 20900 on purpose 2026-10-23: page layer + hashed document citations (measured 19835, +5%)
  "tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-4d3n.schema-output.json": 187500, // 175100 -> 187500 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 178498, +5%); 40300 -> 175100 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 166757, +5%)
  "tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-5d4n.schema-output.json": 28700, // 27200 -> 28700 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 27244, +5%); 25200 -> 27200 on purpose 2026-10-23: page layer + hashed document citations (measured 25896, +5%)
  "tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-malang-6d5n.schema-output.json": 25800, // 24400 -> 25800 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 24562, +5%); 21600 -> 24400 on purpose 2026-10-23: page layer + hashed document citations (measured 23153, +5%)
  "tours__from-surabaya__taman-safari-prigen-bromo-madakaripura-3d2n.schema-output.json": 22900, // 15600 -> 22900 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 21720, +5%); 14400 -> 15600 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 14836, +5%); 12700 -> 14400 on purpose 2026-10-23: page layer + hashed document citations (measured 13680, +5%)
  "tours__from-surabaya__tumpak-sewu-bromo-3d2n.schema-output.json": 48700, // 45500 -> 48700 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 46370, +5%); 14600 -> 45500 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 43243, +5%); 13400 -> 14600 on purpose 2026-11-19: each journey-responsibility stage is a property of the trip (measured 13822, +5%); 11700 -> 13400 on purpose 2026-10-23: page layer + hashed document citations (measured 12686, +5%)
  "tours__from-surabaya__tumpak-sewu-bromo-ijen-4d3n.schema-output.json": 170400, // 157800 -> 170400 on purpose 2026-12-04: each trip photo ImageObject carries copyrightNotice, the fifth licensable-image property (image-publishing skill) (measured 162269, +5%); 33100 -> 157800 on purpose 2026-12-03: every credited crew trip photo shown on the page is one ImageObject (license, creator, contentLocation; decision trip-photos-to-web) (measured 150281, +5%); 31500 -> 33100 on purpose 2026-11-26: itinerary stops name their destination pillar entity (measured 31521, +5%); 29900 -> 31500 on purpose 2026-10-23: page layer + hashed document citations (measured 29980, +5%)
  "verify-jvto__police-safety.schema-output.json": 17200, // 3100 -> 17200 on purpose 2026-10-23: page layer + hashed document citations (measured 16338, +5%)
};
const REGISTRY_NAMES = new Set(JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/organization-identity/external-entities.json"), "utf8")).records.map((record) => record.canonicalName));
const isOrganization = (node) => [].concat(node["@type"]).some((t) => /^(Organization|TravelAgency|LocalBusiness)$/.test(t));

for (const [file, budget] of Object.entries(BUDGETS)) {
  const bytes = JSON.stringify(graphOf(file).filter((node) => !isOrganization(node))).length;
  assert.ok(bytes <= budget, `${file}: ${bytes} bytes of JSON-LD, budget ${budget}`);
}

// Noise inside a graph: a long text appears once. (Measured 2026-10-14 over all 322 outputs: one file repeats a sentence,
// a tour day that restates its scheduled breakfast; it is listed here as known, not hidden.)
const KNOWN_REPEATS = new Set(["tours__from-surabaya__taman-safari-prigen-bromo-madakaripura-3d2n.schema-output.json"]);
for (const file of readdirSync(PAGES)) {
  if (KNOWN_REPEATS.has(file)) continue;
  const seen = new Map();
  (function walk(x) {
    if (typeof x === "string") {
      // A SHA-256 is an identifier, not prose: the same document legitimately carries the same hash wherever it is stated
      // (as the basis of a credential and as a cited document).
      // A registry organisation's name is its identity: every reference is self-contained (type, name, sameAs), so the name
      // legitimately appears once per reference.
      if (x.length >= 60 && !/^https?:/.test(x) && !/^[0-9a-f]{64}$/i.test(x) && !REGISTRY_NAMES.has(x)) seen.set(x, (seen.get(x) ?? 0) + 1);
    } else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") Object.values(x).forEach(walk);
  })(graphOf(file));
  const repeated = [...seen].filter(([, count]) => count > 1).map(([text]) => text.slice(0, 80));
  assert.deepEqual(repeated, [], `${file} repeats a long text inside its own graph`);
}

console.log("schema-size-budget.test.mjs: all assertions passed");
