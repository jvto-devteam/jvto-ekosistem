import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Platform ratings are display-only (EXECUTION_PLAN P0-04, owner 2026-12-07). review-platforms.json
// owns the Google Maps / Trustpilot / TripAdvisor totals; the site may show them with their
// verifiedAt and a link out, but they are never structured data about JVTO itself: no
// aggregateRating or review on an Organization, TravelAgency or LocalBusiness node. A tour's own
// aggregateRating (built from that tour's reviews) is a different thing and is not touched here.

const doc = JSON.parse(
  readFileSync(path.join(root, "1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json"), "utf8"),
);
assert.equal(doc.displayOnly, true, "review-platforms.json must carry displayOnly: true");
assert.ok(doc.profiles.length >= 3, `expected the platform profiles, found ${doc.profiles.length}`);
for (const p of doc.profiles) {
  assert.equal(p.displayOnly, true, `${p.platform}: profile must carry displayOnly: true`);
  assert.ok(p.profileUrl?.startsWith("https://"), `${p.platform}: a shown rating links out to its platform`);
  if (p.rating !== null) assert.match(String(p.verifiedAt), /^\d{4}-\d{2}-\d{2}$/, `${p.platform}: a rating needs its verifiedAt`);
}

const ORG = /^(Organization|TravelAgency|LocalBusiness)$/;
const isOrg = (node) => [].concat(node["@type"] ?? []).some((t) => ORG.test(t));
function* nodes(o) {
  if (Array.isArray(o)) for (const v of o) yield* nodes(v);
  else if (o && typeof o === "object") {
    yield o;
    for (const v of Object.values(o)) yield* nodes(v);
  }
}

// fixtures: the check sees a rating on an org node, and ignores one on a tour
{
  const bad = { "@graph": [{ "@type": ["Organization", "TravelAgency"], aggregateRating: { ratingValue: 4.9 } }] };
  const ok = { "@graph": [{ "@type": "Organization" }, { "@type": ["TouristTrip", "Product"], aggregateRating: { ratingValue: 5 } }] };
  assert.equal([...nodes(bad)].filter((n) => isOrg(n) && (n.aggregateRating || n.review)).length, 1);
  assert.equal([...nodes(ok)].filter((n) => isOrg(n) && (n.aggregateRating || n.review)).length, 0);
}

const dir = path.join(root, "5-experience-engine/json-ld/pages");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
assert.ok(files.length >= 50, `expected the rendered JSON-LD pages, found ${files.length}`);
let orgNodes = 0;
const problems = [];
for (const f of files) {
  for (const n of nodes(JSON.parse(readFileSync(path.join(dir, f), "utf8")))) {
    if (!isOrg(n)) continue;
    orgNodes++;
    if (n.aggregateRating || n.review) problems.push(`${f}: ${n["@id"] ?? "(no @id)"}`);
  }
}
assert.ok(orgNodes >= files.length, `expected an Organization node per page, found ${orgNodes}`);
assert.deepEqual(problems, [], `aggregateRating/review on an Organization node:\n  ${problems.join("\n  ")}`);

console.log(`review-platforms-display-only.test.mjs: all assertions passed (${doc.profiles.length} profiles, ${orgNodes} org nodes)`);
