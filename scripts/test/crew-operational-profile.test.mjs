import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DESTINATION_PATTERNS, REVIEWS_FILE } from "../lib/crew-operational-profile.mjs";

// S-CREW (2026-11-09): every published crew member carries an operational profile (who does what on which route),
// each derived field points at a source that really says it, and the three unpublished crew stay out of every
// rendered output (G2). A null or empty field is allowed only where no source exists, and is then not rendered (G3).

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const people = readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
const reviews = readJson(REVIEWS_FILE).reviews;
const reviewById = new Map(reviews.map((r) => [r.id, r]));
const destinations = readJson("1-knowledge-and-evidence-core/destination-knowledge/destinations-master.json").destinations;
const goals = readJson("state/goals.json");
const roster = people.crew.roster;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const NEW_FIELDS = ["destinationCoverage", "routeFamiliarity", "training", "assignmentModel", "escalationRole", "profileReviewedAt"];

const existsRef = (ref) => {
  if (typeof ref === "string") return existsSync(path.join(root, ref.split("#")[0]));
  if (ref?.decision) return goals.decisions.some((d) => d.id === ref.decision);
  if (ref?.file) return existsSync(path.join(root, ref.file));
  if (ref?.url) return /^https:\/\//.test(ref.url);
  return false;
};

// 1. 11/11 published crew: role, languages, coverage, training, assignment, escalation, review date.
{
  assert.equal(roster.length, 11, "11 published crew");
  assert.equal(roster.filter((m) => m.role === "guide").length, 7);
  assert.equal(roster.filter((m) => m.role === "driver").length, 4);
  for (const m of roster) {
    for (const f of NEW_FIELDS) assert.ok(f in m, `${m.code}: ${f} is declared (null only when no source exists)`);
    assert.ok(["guide", "driver"].includes(m.role), `${m.code}: role`);
    assert.ok(Array.isArray(m.languages) && m.languages.length, `${m.code}: languages`);
    assert.match(m.profileReviewedAt, ISO, `${m.code}: profileReviewedAt`);

    // Coverage: every review id exists, names this person, and describes the destination.
    assert.ok(Array.isArray(m.destinationCoverage) && m.destinationCoverage.length, `${m.code}: destinationCoverage`);
    for (const d of m.destinationCoverage) {
      const dest = destinations.find((x) => String(x.id) === d.destinationId);
      assert.ok(dest && dest.name === d.destination, `${m.code}: ${d.destination} is a destinations-master record`);
      const pattern = DESTINATION_PATTERNS.find((p) => p.id === d.destinationId).re;
      assert.equal(d.sourceRefs.file, REVIEWS_FILE);
      assert.equal(d.sourceRefs.reviewIds.length, d.reviewCount, `${m.code}/${d.destination}: count = ids`);
      for (const id of d.sourceRefs.reviewIds) {
        const r = reviewById.get(id);
        assert.ok(r, `${m.code}: review ${id} is in the corpus`);
        assert.ok(r.crewCodes?.includes(m.code), `${m.code}: review ${id} names them`);
        assert.ok(pattern.test(r.review), `${m.code}: review ${id} describes ${d.destination}`);
      }
    }

    // Route familiarity: each route is a product contract and each review is linked to it and names this person.
    assert.ok(Array.isArray(m.routeFamiliarity), `${m.code}: routeFamiliarity`);
    for (const rf of m.routeFamiliarity) {
      assert.ok(existsSync(path.join(root, rf.sourceRefs.contract)), `${m.code}: ${rf.route} has a product contract`);
      assert.equal(rf.sourceRefs.reviewIds.length, rf.reviewCount);
      for (const id of rf.sourceRefs.reviewIds) {
        const r = reviewById.get(id);
        assert.ok(r?.crewCodes?.includes(m.code) && `/${r.packageSlug}` === rf.route, `${m.code}: review ${id} is a ${rf.route} review naming them`);
      }
    }

    // Training: guides took part in the BBKSDA-supervised training (decision all-guides-attended-bbksda-training);
    // the decision does not extend to drivers, so no driver may carry it.
    assert.ok(Array.isArray(m.training), `${m.code}: training is a list`);
    const bbksda = m.training.find((t) => t.id === "bbksda-guide-training-2024-05");
    if (m.role === "guide") {
      assert.ok(bbksda, `${m.code}: BBKSDA guide training recorded`);
      assert.equal(bbksda.startDate, "2024-05-20");
      assert.equal(bbksda.endDate, "2024-05-22");
      assert.ok(bbksda.sourceRefs.some((r) => r.decision === "all-guides-attended-bbksda-training"), `${m.code}: training cites the owner decision`);
    } else {
      assert.equal(bbksda, undefined, `${m.code}: drivers are not covered by the guide-training decision`);
    }
    for (const t of m.training) for (const ref of t.sourceRefs) assert.ok(existsRef(ref), `${m.code}: training source ${JSON.stringify(ref)} resolves`);

    // Assignment: the group-size rule from the contracts, and this person's place in it.
    const a = m.assignmentModel;
    assert.ok(a && a.groupSizeRule && a.personRole, `${m.code}: assignmentModel`);
    assert.match(a.groupSizeRule, /1–3 guests/);
    assert.match(a.groupSizeRule, /4\+ guests/);
    if (m.role === "driver" && !m.languages.includes("English")) {
      assert.ok(!/driver-guide/i.test(a.personRole), `${m.code}: an Indonesian-only driver is never the driver-guide`);
    }
    for (const ref of a.sourceRefs) assert.ok(existsRef(ref), `${m.code}: assignment source ${JSON.stringify(ref)} resolves`);

    const e = m.escalationRole;
    assert.ok(e && e.onTrip && e.escalatesTo, `${m.code}: escalationRole`);
    for (const ref of e.sourceRefs) assert.ok(existsRef(ref), `${m.code}: escalation source ${JSON.stringify(ref)} resolves`);
  }
}

// 2. The new fields are public on purpose (allowlist) and classified in the exposure registry.
{
  for (const f of NEW_FIELDS) assert.ok(people.publicFieldAllowlist.crew.includes(f), `allowlist carries ${f}`);
  const g = readJson("5-experience-engine/contracts/data-exposure-registry.json").fields.people.groups.crewRoster;
  for (const f of NEW_FIELDS) assert.equal(g[f]?.status, "shown", `registry: crewRoster.${f} is shown`);
}

// 3. G2: the three unpublished crew appear nowhere in the rendered outputs or llms.txt, except inside a guest's own
// verbatim review text (a quote is never edited). No profile route, no Person id, no name outside a quote.
{
  const unpublished = people.crew.unpublished;
  assert.equal(unpublished.length, 3);
  const quoteTexts = reviews.map((r) => String(r.review ?? "").replace(/\s+/g, " ").trim()).filter((t) => t.length > 20);
  const isQuote = (s) => {
    const t = s.replace(/\s+/g, " ").trim();
    return quoteTexts.some((q) => q.includes(t.slice(0, 200)) || t.includes(q.slice(0, 200)));
  };
  const names = unpublished.flatMap((u) => [u.name, ...(u.googleReviewMentions?.aliases ?? [])]);
  const nameRe = new RegExp(`\\b(${[...new Set(names)].join("|")})\\b`);
  const codeRe = new RegExp(`our-team/(${unpublished.map((u) => u.code).join("|")})\\b`);
  const dirs = ["5-experience-engine/public-website", "5-experience-engine/json-ld", "5-experience-engine/knowledge-feed", "5-experience-engine/manifests"];
  const files = [];
  const walk = (rel) => {
    for (const n of readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const next = `${rel}/${n.name}`;
      if (n.isDirectory()) walk(next);
      else if (n.name.endsWith(".json")) files.push(next);
    }
  };
  dirs.filter((d) => existsSync(path.join(root, d))).forEach(walk);
  assert.ok(files.length > 100, `scanned ${files.length} rendered files`);
  const leaks = [];
  for (const f of files) {
    const text = readFileSync(path.join(root, f), "utf8");
    if (codeRe.test(text)) leaks.push(`${f}: profile route/id of an unpublished crew`);
    (function scan(x) {
      if (typeof x === "string") {
        if (nameRe.test(x) && !isQuote(x)) leaks.push(`${f}: ${x.slice(0, 80)}`);
      } else if (x && typeof x === "object") Object.values(x).forEach(scan);
    })(JSON.parse(text));
  }
  const llms = readFileSync(path.join(root, "public/llms.txt"), "utf8");
  for (const line of llms.split("\n")) if ((nameRe.test(line) && !isQuote(line)) || codeRe.test(line)) leaks.push(`llms.txt: ${line.slice(0, 80)}`);
  assert.deepEqual(leaks, [], "unpublished crew leak into rendered output");
}

console.log("crew-operational-profile.test.mjs: all assertions passed");
