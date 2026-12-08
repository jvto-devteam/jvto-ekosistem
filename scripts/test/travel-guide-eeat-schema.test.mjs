/**
 * travel-guide-eeat-schema.test.mjs
 *
 * Regression guard for E-E-A-T attribution on the travel-guide pages (Wave 2 of the blog E-E-A-T work):
 *   1. Every published travel-guide page (the index hub included) names the founder as `author` on its
 *      `#webpage` node.
 *   2. `reviewedBy` (the doctor) appears on exactly the two health pages people.json contentReviews records
 *      as reviewed by him (owner OD-F, 2026-11-19) and nowhere else.
 *   3. Every bare @id in author / reviewedBy / about / mentions is one jvto-web also defines, so nothing
 *      dangles on the live page.
 *   4. The Ijen health-screening page keeps its `about` (the doctor) and its two BBKSDA `mentions`, and cites every
 *      dated incident report in destination-knowledge/ijen-incidents.json (moved here from the Kawah Ijen guide post,
 *      consolidated 2026-11-26) and carries its evidence images.
 *   5. The stale "JVTO ops team" author label is gone from sources and rendered outputs.
 */
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOCTOR_ID, FOUNDER_ID, TERM_SE1658_ID, TERM_SE35_ID } from "../lib/build-article-eeat-schema.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ORIGIN = "https://javavolcano-touroperator.com";
const ALLOWED_GLOBAL_REFS = new Set([FOUNDER_ID, DOCTOR_ID, TERM_SE35_ID, TERM_SE1658_ID]);
const REVIEWED_ROUTES = new Set(["/travel-guide/ijen-health-screening", "/travel-guide/packing-and-fitness"]);
const readJson = async (rel) => JSON.parse(await readFile(path.join(ROOT, rel), "utf8"));
const CONTENT_REVIEWS = (await readJson("1-knowledge-and-evidence-core/people-and-crew/people.json")).contentReviews.entries;

const dir = "1-knowledge-and-evidence-core/travel-guide";
const files = (await readdir(path.join(ROOT, dir))).filter((f) => f.endsWith(".source.json"));
let checked = 0;
const reviewed = [];
for (const file of files) {
  const source = await readJson(`${dir}/${file}`);
  if (source.domain !== "travel-guide" || source.meta?.status !== "published") continue;
  const pageFile = source.route.replace(/^\/+/, "").replace(/\//g, "__");
  const rel = `5-experience-engine/json-ld/pages/${pageFile}.schema-output.json`;
  const graph = (await readJson(rel))?.json_ld?.["@graph"] ?? [];
  const page = graph.find((n) => n["@id"] === `${ORIGIN}${source.route}#webpage`);
  assert.ok(page, `${rel}: no #webpage node`);
  checked += 1;

  // 1. author
  assert.deepEqual(page.author, { "@id": FOUNDER_ID }, `${source.route}: #webpage.author must be ${FOUNDER_ID}`);

  // 2. reviewer only where people.json contentReviews records a review of the whole page
  assert.equal(source.meta?.tags, undefined, `${source.route}: travel-guide pages carry no tags`);
  if (REVIEWED_ROUTES.has(source.route)) {
    assert.ok(
      CONTENT_REVIEWS.some((e) => e.route === source.route && e.scope === "page" && e.reviewer === "dr-ahmad-irwandanu"),
      `${source.route}: no contentReviews entry for the doctor`,
    );
    assert.deepEqual(page.reviewedBy, { "@id": DOCTOR_ID }, `${source.route}: #webpage.reviewedBy must be ${DOCTOR_ID}`);
    reviewed.push(source.route);
  } else {
    assert.equal(page.reviewedBy, undefined, `${source.route}: must not claim a medical review it never had`);
  }

  // 3. no dangling @id
  for (const ref of [page.author, page.reviewedBy, ...(page.about ?? []), ...(page.mentions ?? [])].filter(Boolean)) {
    assert.ok(ALLOWED_GLOBAL_REFS.has(ref["@id"]), `${source.route}: ${ref["@id"]} is not defined in jvto-web and would dangle on the live page`);
  }
  for (const cit of page.citation ?? []) {
    if (cit["@type"] === "DigitalDocument") {
      // A cited document is identified by its own hash; its issuer is stated where credentials.json records one.
      assert.ok(cit.identifier?.value, `${source.route}: cited document ${cit.url} carries its SHA-256`);
      continue;
    }
    assert.ok(cit.publisher?.name, `${source.route}: citation ${cit.url} needs a named publisher`);
  }
}
assert.equal(checked, 11, `expected 10 travel-guide detail pages plus the index, checked ${checked}`);
assert.deepEqual([...reviewed].sort(), [...REVIEWED_ROUTES].sort(), "reviewedBy must appear on exactly the two health pages");

// 4. Ijen guide keeps its pre-existing graph claims
{
  const graph = (await readJson("5-experience-engine/json-ld/pages/travel-guide__ijen-health-screening.schema-output.json")).json_ld["@graph"];
  const page = graph.find((n) => n["@id"] === `${ORIGIN}/travel-guide/ijen-health-screening#webpage`);
  assert.deepEqual(page.about, [{ "@id": DOCTOR_ID }], "ijen-health-screening: about must stay the doctor");
  assert.deepEqual(page.mentions, [{ "@id": TERM_SE35_ID }, { "@id": TERM_SE1658_ID }], "ijen-health-screening: mentions must stay SE.35 and SE.1658");
  const incidents = (await readJson("1-knowledge-and-evidence-core/destination-knowledge/ijen-incidents.json")).cases;
  const cited = new Set((page.citation ?? []).map((c) => c.url));
  const missing = incidents.filter((c) => !cited.has(c.url)).map((c) => `${c.id} ${c.url}`);
  assert.deepEqual(missing, [], `ijen-health-screening must cite all ${incidents.length} incident reports`);
  assert.ok((page.associatedMedia?.length ?? 0) >= 2, "ijen-health-screening must carry its evidence images");
}

// 5. The retired "JVTO ops team" author label does not return on a travel-guide or blog page
{
  for (const rel of [
    `${dir}/index.source.json`,
    "5-experience-engine/public-website/pages/travel-guide.website-output.json",
    "1-knowledge-and-evidence-core/blog/why-not-unlicensed-ijen-operator.source.json",
    "5-experience-engine/public-website/pages/blog__why-not-unlicensed-ijen-operator.website-output.json",
  ]) {
    const json = await readJson(rel);
    const hits = [];
    (function walk(x) {
      if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === "object") {
        if (x.label === "Author") hits.push(x.value);
        Object.values(x).forEach(walk);
      } else if (typeof x === "string" && /JVTO ops team/i.test(x)) hits.push(x);
    })(json);
    assert.deepEqual(hits, [], `${rel}: no Author label and no "JVTO ops team" (the page byline comes from the schema author)`);
  }
}

console.log("travel-guide-eeat-schema.test.mjs: all assertions passed");
