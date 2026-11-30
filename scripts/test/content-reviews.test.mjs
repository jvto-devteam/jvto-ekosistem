// Master plan Wave 2 (G4): every reviewer the site names has a dated record. people.json contentReviews is the only
// source of reviewedBy: every reviewedBy in a schema output has a scope-"page" entry for that route and person, and
// every entry points at a published route, existing answer blocks and a known person.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REVIEWER_ENTITY_IDS, pageReviewerId } from "../lib/content-reviews.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const people = read("1-knowledge-and-evidence-core/people-and-crew/people.json");
const entries = people.contentReviews.entries;
const routes = new Set(read("5-experience-engine/manifests/route-output-index.json").routes.map((r) => r.route));
const personIds = new Set([...(people.leadership ?? []).map((p) => p.id), people.medicalPartner?.id].filter(Boolean));
const today = new Date().toISOString().slice(0, 10);

// 1. Entries are well formed and point at real things.
const ids = new Set();
for (const e of entries) {
  assert.ok(e.id && !ids.has(e.id), `contentReviews: duplicate or missing id ${e.id}`);
  ids.add(e.id);
  assert.ok(personIds.has(e.reviewer), `${e.id}: reviewer ${e.reviewer} is not a person in people.json`);
  assert.ok(REVIEWER_ENTITY_IDS[e.reviewer], `${e.id}: reviewer ${e.reviewer} has no Person @id`);
  assert.ok(routes.has(e.route), `${e.id}: ${e.route} is not a published route`);
  assert.ok(["page", "sections"].includes(e.scope), `${e.id}: scope must be page or sections`);
  assert.match(e.reviewedAt, /^\d{4}-\d{2}-\d{2}$/, `${e.id}: reviewedAt YYYY-MM-DD`);
  assert.ok(e.reviewedAt <= today, `${e.id}: reviewedAt in the future`);
  assert.ok(typeof e.record === "string" && e.record.length > 20, `${e.id}: record says on what the entry rests`);
  if (e.scope === "page") assert.deepEqual(e.sectionIds, [], `${e.id}: a page review lists no sections`);
  if (e.scope === "sections") {
    assert.ok(e.sectionIds.length > 0, `${e.id}: a sections review lists its sections`);
    // jvto-web prints a sections review as "Medically reviewed by": only the medical partner can hold one.
    assert.equal(e.reviewer, people.medicalPartner?.id, `${e.id}: a sections review is a medical review by the doctor`);
    const slug = e.route.match(/^\/destinations\/([^/]+)$/)?.[1];
    assert.ok(slug, `${e.id}: sections scope is only defined for destination pillars (answer-block ids)`);
    const blockIds = new Set(read(`1-knowledge-and-evidence-core/destination-knowledge/${slug}.content.json`).answerBlocks.map((b) => b.id));
    for (const s of e.sectionIds) assert.ok(blockIds.has(s), `${e.id}: ${s} is not an answer block of ${slug}`);
  }
}

// 2. Every emitted reviewedBy has its entry; a page-scope entry is emitted on its page.
const PAGES = "5-experience-engine/json-ld/pages";
const emitted = [];
for (const file of readdirSync(path.join(root, PAGES))) {
  const doc = read(`${PAGES}/${file}`);
  (function walk(x) {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== "object") return;
    if (x.reviewedBy) for (const r of [].concat(x.reviewedBy)) emitted.push({ route: doc.route, id: r["@id"] });
    Object.values(x).forEach(walk);
  })(doc.json_ld);
}
for (const { route, id } of emitted) {
  assert.equal(pageReviewerId(entries, route), id, `${route}: reviewedBy ${id} has no contentReviews entry (scope page)`);
}
for (const e of entries.filter((x) => x.scope === "page")) {
  assert.ok(emitted.some((x) => x.route === e.route && x.id === REVIEWER_ENTITY_IDS[e.reviewer]), `${e.route}: reviewed page does not emit reviewedBy`);
}

// 3. The visible byline (meta.eeat.reviewedBy, printed by jvto-web ArticleByline) names the same reviewer as the record.
const DOCTOR_NAMES = new Set(["Dr. Ahmad Irwandanu"]);
const SOURCE_DIR = "1-knowledge-and-evidence-core/travel-guide";
for (const file of readdirSync(path.join(root, SOURCE_DIR)).filter((f) => f.endsWith(".source.json"))) {
  const source = read(`${SOURCE_DIR}/${file}`);
  const named = source.meta?.eeat?.reviewedBy;
  const entry = entries.find((e) => e.route === source.route && e.scope === "page");
  if (named) {
    assert.ok(entry, `${source.route}: the page prints reviewer "${named}" but contentReviews has no entry`);
    assert.ok(entry.reviewer === "dr-ahmad-irwandanu" && DOCTOR_NAMES.has(named), `${source.route}: printed reviewer "${named}" != record ${entry.reviewer}`);
  } else {
    assert.ok(!entry, `${source.route}: contentReviews records a review the page does not show`);
  }
}

// 4. The resolver: no entry, no reviewer; a sections entry never names a page reviewer.
assert.equal(pageReviewerId(entries, "/travel-guide/faq"), null);
assert.equal(pageReviewerId(entries, "/destinations/ijen-crater"), null);
assert.equal(pageReviewerId([], "/travel-guide/ijen-health-screening"), null);

console.log("content-reviews.test.mjs: all assertions passed");
