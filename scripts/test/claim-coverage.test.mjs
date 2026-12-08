import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { auditCoreRoutes, auditRoute, CORE_ROUTES, travelerMatrix } from "../lib/claim-coverage.mjs";

// S-CORE (plan §6.3): on the 15 core trust routes no paragraph may carry a
// superlative, and every trust-critical paragraph must sit under claimIds that
// resolve to a ClaimRecord with evidence. Every route answers the six traveler
// questions, in its own sections or through the traveler-questions panel.

const read = async (rel) => JSON.parse(await readFile(rel, "utf8"));
const claims = await read("5-experience-engine/evidence-amplification/claim-registry.output.json");
const evidence = await read("5-experience-engine/evidence-amplification/evidence-registry.output.json");
const routeIndex = await read("5-experience-engine/manifests/route-output-index.json");
const claimById = new Map(claims.records.map((c) => [c.claimId, c]));

// The detector itself: a uniqueness claim and an untagged trust paragraph are caught (red fixture),
// a tagged mechanism paragraph and a quoted negation are not.
{
  const fixture = {
    meta: { answerFirst: "No other East Java volcano tour operator is led by an active Tourist Police officer." },
    content: { payload: { sections: [
      { id: "a", blocks: [{ type: "markdown", body_md: "Every guest on an Ijen itinerary is screened by the responsible physician before the ascent." }] },
      { id: "b", claimIds: ["OPS-SCREENING"], blocks: [{ type: "markdown", body_md: "Every guest on an Ijen itinerary is screened by the responsible physician before the ascent." }] },
      { id: "c", claimIds: ["OPS-CONDITIONS"], blocks: [{ type: "markdown", body_md: "No. Visibility depends on natural conditions and cannot be guaranteed safe or certain." }] },
    ] } },
  };
  const r = auditRoute("/fixture", fixture, claimById);
  assert.equal(r.superlatives.length, 1, "the 'No other operator' sentence must be flagged");
  assert.equal(r.uncovered.length, 2, "the untagged answerFirst and section a must be flagged; b and c are covered");
  assert.equal(r.unresolved.length, 0);
}

// Every core route: zero superlatives, zero trust-critical paragraphs without a resolving claim.
const audits = await auditCoreRoutes();
assert.equal(audits.length, CORE_ROUTES.length);
// Owner wording kept on purpose (owner rule 2026-11-09: the Tourist Police context is never reworded).
// Only these exact sentences are excused; any other uniqueness claim still fails.
const OWNER_KEPT = ["No other East Java volcano tour operator is led by an active Tourist Police officer."];
for (const a of audits) {
  const superlatives = a.superlatives.filter((s) => !OWNER_KEPT.some((kept) => s.includes(kept)));
  assert.deepEqual(superlatives, [], `${a.route}: superlative or uniqueness claim`);
  assert.deepEqual(a.uncovered, [], `${a.route}: trust-critical paragraph without claimIds`);
  assert.deepEqual(a.unresolved, [], `${a.route}: claimId without a ClaimRecord that has evidence`);
  assert.ok(a.trustCritical > 0, `${a.route}: no trust-critical paragraph found, the walker read nothing`);
}

// Every claim a core page cites can show at least one document card (public, with a link).
const showable = new Set(evidence.records
  .filter((r) => r.approvedForPublicUse === true && r.publicDisposition !== "internal_only_privacy" && r.title && (r.documentUrl || r.verifyUrl))
  .map((r) => r.evidenceId));
for (const id of new Set(audits.flatMap((a) => a.claimIds))) {
  const claim = claimById.get(id);
  assert.ok(claim, `${id}: cited on a core page but not in claim-registry`);
  assert.ok(claim.evidenceIds.some((e) => showable.has(e)), `${id}: no evidence record a reader can open`);
}

// Six traveler questions, each with resolving claims and a home route that exists.
{
  const tq = claims.travelerQuestions;
  assert.ok(tq?.heading && tq.readLabel && tq.hereLabel, "panel labels come from governance.json");
  assert.deepEqual(tq.questions.map((q) => q.id), ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6"]);
  const routes = new Set(routeIndex.routes.map((r) => r.route));
  for (const q of tq.questions) {
    assert.ok(q.claimIds.every((id) => claimById.has(id)), `${q.id}: unknown claim`);
    assert.ok(routes.has(q.homeRoute), `${q.id}: home route ${q.homeRoute} is not a rendered route`);
  }
}

// The matrix: 15 routes x 6 questions, every cell a claim with an openable document.
{
  const matrix = await travelerMatrix();
  const cells = matrix.flatMap((r) => r.cells.map((c) => ({ route: r.route, ...c })));
  assert.equal(cells.length, 90);
  const empty = cells.filter((c) => !c.claimId || !c.evidenceId).map((c) => `${c.route} ${c.questionId}`);
  assert.deepEqual(empty, [], "matrix cells without claim or evidence");
  // The homepage renders no panel (hero stays positioning, word budget): all six answered in its own sections.
  assert.ok(matrix.find((r) => r.route === "/").cells.every((c) => c.onPage), "homepage must answer all six questions in its sections");
  // The panel is credited only where it renders (governance.json travelerQuestionsRoutes); owner choice C
  // (2026-12-08) took it off two policy pages, so their cells without an on-page claim are unanswered.
  const governance = JSON.parse(await readFile("1-knowledge-and-evidence-core/evidence-amplification/governance.json", "utf8"));
  const panelRoutes = new Set(governance.travelerQuestionsRoutes);
  for (const c of cells) {
    if (!c.onPage && !panelRoutes.has(c.route)) assert.equal(c.answered, false, `${c.route} ${c.questionId} credited to a panel that does not render`);
  }
  // Defect injection: the same cell on a route without the panel must not count as answered.
  {
    const offPanel = cells.find((c) => !c.onPage && !panelRoutes.has(c.route));
    assert.ok(offPanel && offPanel.where === null, "an off-panel cell has no panel 'where'");
  }
  // Unanswered cells may only shrink: these 7 follow choice C (goals.json backlog trust-matrix-gap-*).
  const KNOWN_UNANSWERED = new Set([
    "/policy/booking-payment-cancellation Q1", "/policy/booking-payment-cancellation Q2", "/policy/booking-payment-cancellation Q5",
    "/policy/inclusions-exclusions Q1", "/policy/inclusions-exclusions Q2", "/policy/inclusions-exclusions Q4", "/policy/inclusions-exclusions Q6",
  ]);
  const unanswered = cells.filter((c) => !c.answered).map((c) => `${c.route} ${c.questionId}`);
  for (const u of unanswered) assert.ok(KNOWN_UNANSWERED.has(u), `new unanswered trust cell: ${u}`);
  const answered = cells.length - unanswered.length;
  const matrixFile = await readFile("state/qa/core-trust-matrix.md", "utf8");
  assert.ok(matrixFile.includes(`**${answered}/90**`), "state/qa/core-trust-matrix.md is stale: run node scripts/lib/claim-coverage.mjs --matrix");
}

console.log(`claim-coverage.test.mjs: all assertions passed (${audits.length} routes, ${audits.reduce((n, a) => n + a.trustCritical, 0)} trust-critical paragraphs)`);
