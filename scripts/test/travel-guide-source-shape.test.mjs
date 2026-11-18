import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// One shape for every /travel-guide source: content.payload.sections is the page body.
// A page that keeps its text in a single payload.body_md string is the old markdown shape;
// the template reads one path only, so the shape is held here, not in the template.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "1-knowledge-and-evidence-core/travel-guide");
const files = readdirSync(dir).filter((name) => name.endsWith(".source.json")).sort();

assert.equal(files.length, 12, "the family has the hub and 11 guides");

export function shapeProblems(source) {
  const problems = [];
  const payload = source?.content?.payload;
  if (!payload || typeof payload !== "object") return ["content.payload is missing"];
  if ("body_md" in payload) problems.push("payload.body_md is the old markdown shape; use sections");
  const sections = payload.sections;
  if (!Array.isArray(sections) || sections.length === 0) {
    problems.push("payload.sections is missing or empty");
    return problems;
  }
  const seen = new Set();
  sections.forEach((section, index) => {
    const label = `sections[${index}]`;
    if (typeof section?.id !== "string" || !/^[a-z0-9_-]+$/.test(section.id)) problems.push(`${label}.id is not a slug`);
    else if (seen.has(section.id)) problems.push(`${label}.id "${section.id}" is used twice`);
    else seen.add(section.id);
    if (section?.title !== undefined && !(typeof section.title === "string" && section.title.trim())) problems.push(`${label}.title is present but empty`);
    const hasText = typeof section?.body_md === "string" && section.body_md.trim().length > 0;
    const hasBlocks = Array.isArray(section?.blocks) && section.blocks.length > 0;
    const hasItems = Array.isArray(section?.items) && section.items.length > 0;
    if (!hasText && !hasBlocks && !hasItems) problems.push(`${label} has no body_md, blocks or items`);
  });
  return problems;
}

for (const name of files) {
  const source = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
  assert.deepEqual(shapeProblems(source), [], `${name}: ${shapeProblems(source).join("; ")}`);
}

// The check itself must fail on a defective source, otherwise a green run proves nothing.
assert.ok(shapeProblems({ content: { payload: { body_md: "x" } } }).length >= 1, "old markdown shape is flagged");
assert.ok(shapeProblems({ content: { payload: { sections: [{ id: "a", title: "A", body_md: "x" }, { id: "a", title: "B", body_md: "y" }] } } }).length >= 1, "duplicate id is flagged");
assert.ok(shapeProblems({ content: { payload: { sections: [{ id: "a", title: " ", body_md: "x" }] } } }).length >= 1, "empty title is flagged");
assert.ok(shapeProblems({ content: { payload: { sections: [{ id: "a", title: "A" }] } } }).length >= 1, "section with no content is flagged");
assert.deepEqual(shapeProblems({ content: { payload: { sections: [{ id: "lead", body_md: "x" }, { id: "b", title: "B", body_md: "y" }] } } }), []);

// Internal metadata, not page text: each page says which question it answers and where the neighbouring
// topics live. The answer is unique per page and every notHere.home is a real travel-guide route.
{
  const sources = files.map((name) => JSON.parse(readFileSync(path.join(dir, name), "utf8")));
  const routes = new Set(sources.map((source) => source.route));
  const answers = new Set();
  for (const source of sources) {
    const scope = source.meta?.scope;
    const answer = scope?.answers;
    assert.ok(typeof answer === "string" && answer.trim(), `${source.route}: meta.scope.answers is missing`);
    assert.ok(!answers.has(answer), `${source.route}: meta.scope.answers repeats another page`);
    answers.add(answer);
    assert.ok(Array.isArray(scope.notHere), `${source.route}: meta.scope.notHere must be a list`);
    for (const entry of scope.notHere) {
      assert.ok(typeof entry?.topic === "string" && entry.topic.trim(), `${source.route}: notHere entry has no topic`);
      assert.ok(routes.has(entry.home), `${source.route}: notHere.home "${entry.home}" is not a travel-guide route`);
      assert.notEqual(entry.home, source.route, `${source.route}: notHere points at the page itself`);
    }
  }
}

// Per-page reference table, measured from the sources. Changing a page's structure on purpose means
// changing its row here, so the change shows in the diff. Every answerFirst must be 40-60 words (an error, not a ceiling that may shrink):
// all twelve pages meet it. A title outside 35-60 characters is only a warning.
const REFERENCE = {
  "best-time-to-visit": { sections: ["intro","season-verdict","month-reference","per-destination","operating-notes"], faqItems: 8 },
  "booking-information": { sections: ["lead","how-to-book","payment-steps-and-details","foc-group-discount-scheme","my-booking-portal","your-e-voucher--the-booking-reference","how-your-crew-meets-you","time-zones-java-and-bali","amendments-and-reschedules","cancellation-and-package-credit"], faqItems: 7 },
  "faq": { sections: ["tours-booking-basics","safety-health-insurance","weather-volcano-closures","luggage-packing-practicalities","students-groups-police-escort","communication-support"], faqItems: 0 },
  "ijen-health-screening": { sections: ["what-the-access-rule-is-","why-the-screening-is-real--and-why-that-matters","what-the-screening-checks","the-process--how-jvto-coordinates-it","the-doctor--verifiable-credentials","what-happens-if-you-are-not-cleared-to-hike","screening-does-not-guarantee-a-safe-hike","screening-photos","reference-values-the-screening-doctor-reads-against","what-you-should-do-before-the-trip","related-destination"], faqItems: 5 },
  "index": { sections: ["lead","before-you-book","health-and-safety","conditions-and-access","preparing-to-travel","if-two-documents-disagree","common-questions"], faqItems: 1 },
  "mount-bromo-logistics": { sections: ["night-sequence","viewpoints","vehicle-temperature","crater-walk","related-destination"], faqItems: 0 },
  "packing-and-fitness": { sections: ["lead","mount-bromo","kawah-ijen","tumpak-sewu","madakaripura","valuables--general-advice","optional-an-8-week-conditioning-plan","related-destinations"], faqItems: 3 },
  "police-escort-for-groups": { sections: ["what-is","how-it-works","who-qualifies"], faqItems: 0 },
  "rijik-monthly-closure": { sections: ["intro","what-is-rijik","check-your-dates","why-it-matters","rijik-vs-pvmbg","how-jvto-handles"], faqItems: 2 },
  "safety-on-tours": { sections: ["risk-aware-planning-not-risk-avoidance","road-and-access-conditions-we-plan-around","plan-b-framework--written-policy-not-a-promise","safety-briefings-before-each-activity","bbksda-supervised-guide-training-at-paltuding","gas-masks-on-ijen-routes","emergency-handling"], faqItems: 3 },
  "tumpak-sewu-logistics": { sections: ["route","when-not-to-go","related-destination"], faqItems: 0 },
  "weather-and-closures": { sections: ["lead","mount-bromo--closures--seasonal-patterns","kawah-ijen--gas-activity-access-rules--closures","tumpak-sewu--madakaripura--rainfall--canyon-conditions","plan-b--what-jvto-does-when-conditions-change"], faqItems: 4 },
};
const REVIEWED_BY = ["ijen-health-screening", "packing-and-fitness"];

export function referenceProblems(source, row) {
  const problems = [];
  const ids = (source.content?.payload?.sections ?? []).map((section) => section.id);
  if (JSON.stringify(ids) !== JSON.stringify(row.sections)) problems.push(`section ids/order changed: ${ids.join(",")}`);
  const faqCount = (source.faq?.payload?.items ?? []).length;
  if (faqCount !== row.faqItems) problems.push(`FAQ items ${faqCount}, table says ${row.faqItems}`);
  const words = String(source.meta?.answerFirst ?? "").trim().split(/\s+/).filter(Boolean).length;
  if (words < 40 || words > 60) problems.push(`answerFirst has ${words} words, outside 40-60`);
  return problems;
}

export function titleWarnings(source) {
  const title = String(source.meta?.title ?? "");
  return title.length >= 35 && title.length <= 60 ? [] : [`title is ${title.length} characters, outside 35-60`];
}

{
  assert.deepEqual(Object.keys(REFERENCE).sort(), files.map((name) => name.replace(".source.json", "")), "reference table covers exactly the files");
  const reviewed = [];
  for (const name of files) {
    const slug = name.replace(".source.json", "");
    const source = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
    assert.deepEqual(referenceProblems(source, REFERENCE[slug]), [], `${slug}: ${referenceProblems(source, REFERENCE[slug]).join("; ")}`);
    for (const w of titleWarnings(source)) console.warn(`WARN ${slug}: ${w}`);
    if (source.meta?.eeat?.reviewedBy) reviewed.push(slug);
  }
  assert.deepEqual(reviewed.sort(), REVIEWED_BY, "pages with meta.eeat.reviewedBy are a fixed set");

  // The comparison itself must fail on a defective source.
  const base = JSON.parse(readFileSync(path.join(dir, "police-escort-for-groups.source.json"), "utf8"));
  const row = REFERENCE["police-escort-for-groups"];
  assert.deepEqual(referenceProblems(base, row), []);
  const dropped = structuredClone(base);
  dropped.content.payload.sections.pop();
  assert.ok(referenceProblems(dropped, row).length >= 1, "a removed section is flagged");
  const grown = structuredClone(base);
  grown.meta.answerFirst += " extra words appended here that push it past sixty words in total for sure now, yes";
  assert.ok(referenceProblems(grown, row).length >= 1, "an answerFirst over 60 words is flagged");
  assert.equal(titleWarnings({ meta: { title: "Short" } }).length, 1, "a short title warns");
  const short = structuredClone(base);
  short.meta.answerFirst = "Too short.";
  assert.ok(referenceProblems(short, row).length >= 1, "an answerFirst under 40 words is flagged");
  const faqChanged = structuredClone(base);
  faqChanged.faq = { payload: { items: [{ question: "q", answer: "a" }] } };
  assert.ok(referenceProblems(faqChanged, row).length >= 1, "a changed FAQ count is flagged");
}

console.log("travel-guide-source-shape.test.mjs: all assertions passed");
