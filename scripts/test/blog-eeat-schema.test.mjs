/**
 * blog-eeat-schema.test.mjs
 *
 * Regression guard for the article E-E-A-T weaver (scripts/lib/build-article-eeat-schema.mjs):
 *   1. Aliases ("Dr. Wiradhanu", "Mr. Sam") resolve to the exact @id both repos define.
 *   2. Every published blog route names its author (the founder) on its `Article` node, so a new post
 *      cannot ship without one.
 *   3. A post tagged medical or health-screening names the doctor as reviewer, and a post that is not about
 *      health does not claim a medical review it never had.
 *   4. Every bare @id on `Article` (author, reviewedBy, about, mentions) is one jvto-web also defines
 *      (GLOBAL_ENTITY_IDS), so nothing dangles after PageJsonLdCombined strips `orgNode.hasCredential`.
 *   5. The Kawah Ijen guide carries all 7 dated incident reports as citations.
 */
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOCTOR_ID, FOUNDER_ID, TERM_SE1658_ID, TERM_SE35_ID, resolveExpertEntityId } from "../lib/build-article-eeat-schema.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ALLOWED_GLOBAL_REFS = new Set([FOUNDER_ID, DOCTOR_ID, TERM_SE35_ID, TERM_SE1658_ID]);
const readJson = async (rel) => JSON.parse(await readFile(path.join(ROOT, rel), "utf8"));

// 1. Alias resolution
assert.equal(resolveExpertEntityId("Dr. Wiradhanu"), DOCTOR_ID);
assert.equal(resolveExpertEntityId("Dr. Danu"), DOCTOR_ID);
assert.equal(resolveExpertEntityId("Dr. Ahmad Irwandanu"), DOCTOR_ID);
assert.equal(resolveExpertEntityId("Mr. Sam"), FOUNDER_ID);
assert.equal(resolveExpertEntityId("Bripka Agung Sambuko"), FOUNDER_ID);
assert.equal(resolveExpertEntityId("Unknown Person"), null);

// 2-4. Every published blog source, checked against its rendered schema output
const blogDir = "1-knowledge-and-evidence-core/blog";
const sourceFiles = (await readdir(path.join(ROOT, blogDir))).filter((f) => f.endsWith(".source.json"));
let checked = 0;
for (const file of sourceFiles) {
  const source = await readJson(`${blogDir}/${file}`);
  if (source.domain !== "blog" || source.slug === "index" || source.meta?.status !== "published") continue;
  const pageFile = source.route.replace(/^\/+/, "").replace(/\//g, "__");
  const rel = `5-experience-engine/json-ld/pages/${pageFile}.schema-output.json`;
  const graph = (await readJson(rel))?.json_ld?.["@graph"] ?? [];
  const article = graph.find((n) => n["@id"] === `https://javavolcano-touroperator.com${source.route}#webpage`);
  assert.ok(article, `${rel}: no #webpage node`);
  // One node carries the page and the post (jvto-web adds no second BlogPosting): owner's publication date, dateModified = last review.
  assert.deepEqual([].concat(article["@type"]).sort(), ["BlogPosting", "WebPage"], `${source.route}: the post is one WebPage+BlogPosting node`);
  assert.equal(article.datePublished, source.meta.datePublished, `${source.route}: datePublished is the owner's date`);
  assert.match(String(article.datePublished ?? ""), /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/);
  assert.equal(article.dateModified, source.meta.lastReviewed);
  assert.ok(article.headline, `${source.route}: headline`);
  checked += 1;

  assert.deepEqual(article.author, { "@id": FOUNDER_ID }, `${source.route}: Article.author must be ${FOUNDER_ID}`);
  assert.match(String(article.lastReviewed ?? ""), /^\d{4}-\d{2}-\d{2}$/, `${source.route}: Article.lastReviewed must be YYYY-MM-DD`);

  const tags = source.meta?.tags ?? [];
  const medical = tags.includes("medical") || tags.includes("health-screening");
  if (medical) {
    assert.deepEqual(article.reviewedBy, { "@id": DOCTOR_ID }, `${source.route}: a health post must name the doctor as reviewer`);
    assert.ok((article.about ?? []).some((a) => a["@id"] === DOCTOR_ID), `${source.route}: a health post is about the doctor's practice`);
  } else {
    assert.equal(article.reviewedBy, undefined, `${source.route}: a post that is not about health must not claim a medical review`);
  }

  for (const ref of [...(article.about ?? []), ...(article.mentions ?? [])]) {
    assert.ok(ALLOWED_GLOBAL_REFS.has(ref["@id"]), `${source.route}: ${ref["@id"]} is not defined in jvto-web and would dangle on the live page`);
  }
  for (const cit of article.citation ?? []) {
    if (cit["@type"] === "DigitalDocument") {
      // A cited document is identified by its own hash; its issuer is stated where credentials.json records one.
      assert.ok(cit.identifier?.value, `${source.route}: cited document ${cit.url} carries its SHA-256`);
      continue;
    }
    assert.ok(cit.publisher?.name, `${source.route}: citation ${cit.url} needs a named publisher`);
  }
}
assert.ok(checked >= 3, `expected at least the 3 published blog posts, checked ${checked}`);

// Crew size typed into a post must match the published roster (a stale "14" once shipped this way).
{
  const crew = (await readJson("1-knowledge-and-evidence-core/people-and-crew/people.json")).crew;
  const count = (v) => (Array.isArray(v) ? v.length : v);
  const words = { four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11 };
  const num = (w) => (/^\d+$/.test(w) ? Number(w) : words[w.toLowerCase()]);
  for (const file of sourceFiles) {
    const text = JSON.stringify((await readJson(`${blogDir}/${file}`)).content ?? {});
    for (const m of text.matchAll(/\b(\w+) KTA-credentialed crew/g)) {
      assert.equal(num(m[1]), count(crew.total), `${file}: "${m[0]}" must equal the published roster (${count(crew.total)})`);
    }
    for (const m of text.matchAll(/\b(\w+) guides and (\w+) drivers/gi)) {
      assert.equal(num(m[1]), count(crew.guides), `${file}: "${m[0]}" guides must equal the roster (${count(crew.guides)})`);
      assert.equal(num(m[2]), count(crew.drivers), `${file}: "${m[0]}" drivers must equal the roster (${count(crew.drivers)})`);
    }
  }
}

// 5. The Kawah Ijen guide carries every dated incident report, and its evidence images
const guide = (await readJson("5-experience-engine/json-ld/pages/blog__2026-06-11-kawah-ijen-guide.schema-output.json")).json_ld["@graph"].find(
  (n) => n["@id"] === "https://javavolcano-touroperator.com/blog/2026-06-11-kawah-ijen-guide#webpage"
);
const incidents = (await readJson("1-knowledge-and-evidence-core/destination-knowledge/ijen-incidents.json")).cases;
// (the guide also cites the hashed documents it talks about; those are DigitalDocuments, not incident reports)
const reports = (guide.citation ?? []).filter((c) => c["@type"] !== "DigitalDocument");
assert.equal(reports.length, incidents.length, `kawah-ijen-guide must cite all ${incidents.length} incident reports, got ${reports.length}`);
assert.ok((guide.associatedMedia?.length ?? 0) >= 2, "kawah-ijen-guide must carry its evidence images");

console.log("blog-eeat-schema.test.mjs: all assertions passed");
