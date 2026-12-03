// Gate G6 must fail on a real defect, otherwise a green run proves nothing (same discipline as
// scripts/test/schema-parity.test.mjs). Each block below seeds one defect into an otherwise passing
// contract and asserts the exact failure. The last block runs the gate on the repo itself.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blockFailures, validateFanout } from "../lib/fanout-contract.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const DK = "1-knowledge-and-evidence-core/destination-knowledge";
const read = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

const Q1 = "How high is Kawah Ijen, and where is it?";
const Q2 = "Is the sulphur gas at Ijen dangerous, and is a gas mask provided?";

function block(id, question, extra = {}) {
  return { id, question, answer: "A self-contained answer with a number in it.", body_md: "", ...extra };
}

function fixture() {
  const height = block("height-location", Q1, {
    claimRefs: [],
    fanoutTags: ["ijen height", "2386 m"],
    facts: [{ claimRef: "destination.ijen-crater.altitude", value: 2386 }],
    scope: { answers: ["height"] },
  });
  const gas = block("gas-mask", Q2, {
    claimRefs: ["C1"],
    fanoutTags: ["ijen gas mask"],
    facts: [{ claimRef: "C1", value: "volcanic-grade gas mask" }],
    answer: "A volcanic-grade gas mask is provided for every guest.",
    scope: { answers: ["hazard"], notHere: [{ topic: "Screening details", home: "/travel-guide/ijen-health-screening" }] },
    body_md: "How the screening works: [Ijen Health Screening](/travel-guide/ijen-health-screening).",
  });
  const doc = { slug: "ijen-crater", altitude: 2386, answerBlocks: [height, gas] };
  const contract = {
    schema_version: "jvto/contract/fanout-coverage/v1",
    themes: [
      { key: "height", label: "Height", question: Q1 },
      { key: "hazard", label: "Hazard", question: Q2 },
    ],
    pillars: [{ slug: "ijen-crater", route: "/destinations/ijen-crater", cells: { height: { blocks: ["height-location"] }, hazard: { blocks: ["gas-mask"] } } }],
  };
  return {
    contract,
    destinations: [{ slug: "ijen-crater", doc }],
    routes: new Set(["/destinations/ijen-crater", "/travel-guide/ijen-health-screening"]),
    faqQuestions: { "ijen-crater": [Q1, Q2] },
    requiredPillars: [],
  };
}

const run = (patch = {}) => {
  const f = fixture();
  const args = { ...f, ...patch };
  if (patch.mutate) { patch.mutate(args); delete args.mutate; }
  return validateFanout(args);
};

const failsWith = (result, needle) => {
  assert.ok(
    result.failures.some((f) => f.includes(needle)),
    `expected a failure containing ${JSON.stringify(needle)}, got:\n${result.failures.join("\n") || "(none)"}`,
  );
};

// 1. The fixture is clean: 2 of 2 cells covered.
{
  const r = run();
  assert.deepEqual(r.failures, [], `clean fixture failed:\n${r.failures.join("\n")}`);
  assert.equal(r.covered, 2);
  assert.equal(r.total, 2);
}

// 2. A cell that names a block the pillar does not have.
{
  const r = run({ mutate: (a) => { a.contract.pillars[0].cells.height.blocks = ["no-such-block"]; } });
  failsWith(r, "does not exist");
  assert.equal(r.covered, 1);
}

// 3. A theme the block does not claim in scope.answers.
{
  const r = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].scope.answers = ["hazard"]; } });
  failsWith(r, "scope.answers does not include height");
}

// 4. The builder dropped the block: the question is not in the built FAQPage.
{
  const r = run({ faqQuestions: { "ijen-crater": [Q1] } });
  failsWith(r, "not in the built FAQPage");
}

// 5. A theme with no cell, and a theme marked both covered and notApplicable.
{
  const r = run({ mutate: (a) => { delete a.contract.pillars[0].cells.hazard; } });
  failsWith(r, "has no cell");
  const both = run({ mutate: (a) => { a.contract.pillars[0].cells.hazard = { blocks: ["gas-mask"], notApplicable: "no gas at this site" }; } });
  failsWith(both, "both covered and notApplicable");
}

// 6. notApplicable with a reason is legitimate cover-free; without one it fails.
{
  const r = run({ mutate: (a) => { a.contract.pillars[0].cells.hazard = { notApplicable: "No volcanic gas at this site." }; } });
  assert.deepEqual(r.failures, [], `notApplicable with a reason failed:\n${r.failures.join("\n")}`);
  assert.equal(r.covered, 1);
  const empty = run({ mutate: (a) => { a.contract.pillars[0].cells.hazard = {}; } });
  failsWith(empty, "neither blocks nor a notApplicable reason");
}

// 7. Tag hygiene: not a lowercase search phrase, duplicated, empty.
{
  const upper = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].fanoutTags = ["Ijen Height"]; } });
  failsWith(upper, "is not a lowercase search phrase");
  const dup = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].fanoutTags = ["ijen height", "ijen height"]; } });
  failsWith(dup, "duplicate fanoutTags");
  const none = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].fanoutTags = []; } });
  failsWith(none, "fanoutTags must be a non-empty list");
}

// 8. scope without fanoutTags is a theme with no retrieval synonyms.
{
  const r = run({ mutate: (a) => { delete a.destinations[0].doc.answerBlocks[0].fanoutTags; } });
  failsWith(r, "without fanoutTags");
}

// 9. notHere: unknown home, home pointing at itself, and a home the block never links.
{
  const unknown = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[1].scope.notHere[0].home = "/nowhere"; } });
  failsWith(unknown, "is not a route");
  const self = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[1].scope.notHere[0].home = "/destinations/ijen-crater"; } });
  failsWith(self, "points at its own page");
  const unlinked = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[1].body_md = ""; } });
  failsWith(unlinked, "is not linked from the block");
}

// 10. facts: source mismatch, unknown path, ref outside claimRefs, value not in the text.
{
  const wrong = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].facts[0].value = 2400; } });
  failsWith(wrong, "but the source says");
  const ghost = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].facts[0].claimRef = "destination.ijen-crater.no_such_field"; } });
  failsWith(ghost, "resolves to nothing");
  const otherPillar = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[0].facts[0].claimRef = "destination.mount-bromo.altitude"; } });
  failsWith(otherPillar, "points at another pillar");
  const unclaimed = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[1].facts[0].claimRef = "C9"; } });
  failsWith(unclaimed, "is not one of the block claimRefs");
  const unstated = run({ mutate: (a) => { a.destinations[0].doc.answerBlocks[1].facts[0].value = "escape ladder"; } });
  failsWith(unstated, "is not stated in the block text");
}

// 11. A theme declared in the contract but covered by no pillar.
{
  const r = run({ mutate: (a) => { a.contract.themes.push({ key: "operator", label: "Operator", question: "Who operates?" }); } });
  failsWith(r, "is never covered or marked notApplicable by any pillar");
}

// 12. The G6 pillars are required unless the caller narrows them.
{
  const r = validateFanout({ ...fixture(), requiredPillars: ["ijen-crater", "mount-bromo"] });
  failsWith(r, "does not cover mount-bromo");
}

// 13. blockFailures is usable on its own (the gate and this test share one implementation).
{
  const out = blockFailures({
    slug: "ijen-crater",
    doc: { altitude: 2386 },
    block: block("x", "q", { fanoutTags: ["ok tag"], scope: { answers: ["height"] } }),
    themes: [{ key: "height" }],
    routes: new Set(["/destinations/ijen-crater"]),
    ownRoute: "/destinations/ijen-crater",
  });
  assert.deepEqual(out, []);
}

// 14. The repo itself: 8 themes x 3 pillars, no failure.
{
  const contract = read(`${DK}/fanout-coverage.json`);
  const destinations = readdirSync(path.join(ROOT, DK))
    .filter((f) => f.endsWith(".content.json"))
    .sort()
    .map((f) => ({ slug: f.slice(0, -".content.json".length), doc: read(`${DK}/${f}`) }));
  const routes = new Set(read("5-experience-engine/manifests/route-output-index.json").routes.map((r) => r.route));
  const faqQuestions = {};
  for (const f of readdirSync(path.join(ROOT, "5-experience-engine/json-ld/pages"))) {
    const m = /^destinations__([^_].*)\.schema-output\.json$/.exec(f);
    if (!m) continue;
    const doc = JSON.parse(readFileSync(path.join(ROOT, "5-experience-engine/json-ld/pages", f), "utf8"));
    const faq = (doc.json_ld?.["@graph"] ?? []).find((n) => [].concat(n["@type"] ?? []).includes("FAQPage"));
    faqQuestions[m[1]] = [].concat(faq?.mainEntity ?? []).map((q) => q?.name).filter(Boolean);
  }
  const r = validateFanout({ contract, destinations, routes, faqQuestions });
  assert.deepEqual(r.failures, [], `repo fan-out contract failed:\n${r.failures.join("\n")}`);
  assert.equal(r.total, 24, "8 themes x 3 pillars");
  assert.equal(r.covered, 24, "every cell is answered by a rendered block");
}

console.log("fanout-contract.test.mjs: all assertions passed");
