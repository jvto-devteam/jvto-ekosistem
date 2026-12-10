// T35 (audit pack 2026-12-08, owner default Q3): no Review in any rendered JSON-LD page names a Person as itemReviewed.
// A guest reviews a tour (or JVTO), not a guide: a review praising one crew member points at its package's
// #tour stub, or is left out of the graph (its text still shows on the page). Crew Person nodes keep only a
// ReviewAction count. This gate reads every json-ld/pages/*.schema-output.json and fails on the first such node.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveItemReviewed, buildReviewDetailReviewNode } from "../lib/review-schema/build-review-nodes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PAGES = path.join(ROOT, "5-experience-engine/json-ld/pages");

/** Every Review node in one graph whose itemReviewed is a Person (inline @type, or an @id that is a Person node). */
export function reviewsOfPerson(graph) {
  const typeById = new Map();
  const reviews = [];
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    const types = [].concat(o["@type"] ?? []);
    if (o["@id"] && types.length) typeById.set(o["@id"], types);
    if (types.includes("Review")) reviews.push(o);
    Object.values(o).forEach(walk);
  };
  walk(graph);
  return reviews.filter((r) => {
    const it = r.itemReviewed;
    if (!it) return false;
    const types = [].concat(it["@type"] ?? typeById.get(it["@id"]) ?? []);
    return types.includes("Person") || /\/our-team\/[^/#]+#person$/.test(String(it["@id"] ?? ""));
  });
}

{
  // Injected defect: an inline Person, a Person by @id, and the profile #person id must each be caught.
  const bad = {
    "@graph": [
      { "@type": "Person", "@id": "https://x/why-jvto/our-team/kiki#person" },
      { "@type": "Review", "@id": "a", itemReviewed: { "@id": "https://x/why-jvto/our-team/kiki#person" } },
      { "@type": "Review", "@id": "b", itemReviewed: { "@type": "Person", name: "Someone" } },
      { "@type": "Review", "@id": "c", itemReviewed: { "@id": "https://y/why-jvto/our-team/boy#person" } },
      { "@type": "Review", "@id": "ok", itemReviewed: { "@id": "https://x/tours/from-bali/x#tour" } },
    ],
  };
  assert.deepEqual(reviewsOfPerson(bad).map((r) => r["@id"]), ["a", "b", "c"]);
}

{
  // The resolver: one crew member + package → the package; one crew member, no package → null (no node).
  const roster = ["kiki"];
  const withPkg = { id: 1, crewCodes: ["kiki"], packageSlug: "tours/from-bali/bromo-ijen-3d2n", packageName: "Bromo Ijen", review: "Great", star: 5, platform: "Google", date: "2026-01-01" };
  const noPkg = { ...withPkg, packageSlug: null, packageName: null };
  assert.equal(resolveItemReviewed(withPkg, { crewRoster: roster })["@id"], "https://javavolcano-touroperator.com/tours/from-bali/bromo-ijen-3d2n#tour");
  assert.equal(resolveItemReviewed(noPkg, { crewRoster: roster }), null);
  assert.equal(buildReviewDetailReviewNode(noPkg, { crewRoster: roster }), null);
  // A general review (no package) gets no node either: a Review of JVTO's own Organization is self-serving (2026-12-10).
  assert.equal(resolveItemReviewed({ ...noPkg, crewCodes: [] }, { crewRoster: roster }), null);
}

{
  const files = readdirSync(PAGES).filter((f) => f.endsWith(".schema-output.json"));
  assert.ok(files.length > 300, `read ${files.length} page graphs`);
  let reviewCount = 0;
  const offenders = [];
  for (const f of files) {
    const doc = JSON.parse(readFileSync(path.join(PAGES, f), "utf8"));
    const graph = doc.json_ld ?? doc;
    reviewCount += JSON.stringify(graph).split('"@type":"Review"').length - 1;
    for (const r of reviewsOfPerson(graph)) offenders.push(`${f} ${r["@id"]}`);
  }
  assert.ok(reviewCount > 0, "sanity: the corpus has Review nodes to check");
  assert.deepEqual(offenders, [], `Review nodes about a Person:\n${offenders.slice(0, 10).join("\n")}`);
}

console.log("no-review-of-person.test.mjs: all assertions passed");
