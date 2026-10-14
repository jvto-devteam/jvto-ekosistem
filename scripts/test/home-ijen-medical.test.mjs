import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const core1 = "1-knowledge-and-evidence-core";
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

const home = readJson(`${core1}/home/index.source.json`);
const medical = home.content.payload.sections.find((s) => s.id === "ijen-medical");
const people = readJson(`${core1}/people-and-crew/people.json`);
const credentials = readJson(`${core1}/credentials-and-public-evidence/credentials.json`).credentials;
const workflow = readJson("4-operations-core/health-certificate-status/ijen-health-screening-workflow.json");
const inventory = JSON.stringify(readJson(`${core1}/credentials-and-public-evidence/verify-jvto-assets-inventory.json`));

assert.ok(medical, "home source has no ijen-medical section");
const words = (s) => String(s).split(" ").filter(Boolean).length;
const factText = (medical.facts ?? []).map((f) => `${f.label}: ${f.value}`).join(" ");
const text = [medical.heading, medical.answer, medical.sideNote, factText, medical.cta?.label].join(" ");
const se35 = credentials.find((c) => c.key === "bbksda-se-35");
const str = people.medicalPartner.credentials.str;

// Shape for search and AI answers (docs/answer-first-editorial-rules.md): the heading is the question a traveller
// types, the first paragraph answers it on its own in 40-60 words, and the details sit in labelled rows a crawler can
// lift one by one. For a regulatory topic the lead names the rule, its issuer, its number and its date.
{
  assert.match(medical.heading, /^(Do|Does|Is|Are|Can|What|How|Why|When|Where|Who)\b.*[?]$/, "heading must be the question a traveller asks");
  assert.ok(medical.heading.includes("Kawah Ijen"), "the heading names the place: Kawah Ijen");
  const n = words(medical.answer);
  assert.ok(n >= 40 && n <= 60, `answer is ${n} words; the answer-first rule is 40-60`);
  assert.ok(medical.answer.includes(se35.value), `the lead cites the circular by its number: ${se35.value}`);
  assert.ok(medical.answer.includes(se35.dateIssued), `the lead gives the circular's date: ${se35.dateIssued}`);
  assert.ok(medical.answer.includes("BBKSDA Jawa Timur"), "the lead names the issuing authority");
  assert.ok(medical.answer.includes(`STR ${str}`), `the lead gives the doctor's registration number: STR ${str}`);
  assert.ok(medical.answer.includes(people.medicalPartner.name), `the doctor is named exactly as people.json: ${people.medicalPartner.name}`);
  assert.ok(/every guest/i.test(medical.answer), "the lead says the certificate is for every guest");
  assert.ok(/private JVTO Ijen tour/i.test(medical.answer), "the lead ties the screening to the page's H1: private JVTO Ijen tours");
  assert.ok(/reported by TIMES Indonesia/.test(medical.answer), "SE.35 is press-sourced: say 'reported by TIMES Indonesia', never that JVTO holds the document");
  assert.ok(/not a guarantee/i.test(medical.answer), "state the limit in the lead: a pre-hike assessment, not a guarantee");
  assert.ok(!/(^| )we |(^| )our (own )?doctor/i.test(medical.answer.replace(/Our Ijen packages/g, "")), "keep the lead in the third person: the doctor is a medical partner, not an employee");
}

// Fact density the way jvto-web scripts/validate-geo-ci.mjs counts it (keep these patterns in step with its
// FACT_PATTERNS): distinct facts divided by sentences of three words or more. The homepage is not scored there
// and must not get a data-answer-block (decision homepage-answer-block-restored); the bar is the same one the
// other pages meet.
{
  const patterns = [
    /\bSE\.\d+(?:\/[\w.]+)*/g,
    /\b(?:KTA|SIP|STR|NPWP)[-\s:]?[A-Z0-9][\w\-./]{3,}/g,
    /\b\d{4}-\d{2}-\d{2}\b/g,
    /\bSHA-256\b/g,
  ];
  const facts = new Set();
  for (const re of patterns) for (const m of medical.answer.matchAll(re)) facts.add(m[0].trim().toLowerCase());
  const sentences = medical.answer.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter((s) => s.trim().split(" ").length >= 3);
  assert.ok(facts.size >= 3, `lead carries ${facts.size} measurable facts; at least 3 are required`);
  assert.ok(facts.size / sentences.length >= 1, `lead fact density ${(facts.size / sentences.length).toFixed(2)} is below 1.0`);
}

// Labelled rows: one fact per row, in a fixed order, each value readable on its own.
{
  const labels = (medical.facts ?? []).map((f) => f.label);
  assert.deepEqual(labels, ["Doctor", "Where and when", "Checked", "Result", "Included"], `fact rows: ${labels.join(", ")}`);
  const row = (label) => medical.facts.find((f) => f.label === label).value;
  assert.ok(/general practitioner/i.test(row("Doctor")) && /SatuSehat/.test(row("Doctor")) && /SHA-256/.test(row("Doctor")), "Doctor row: role, Kemenkes SatuSehat registry, hashed SIP");
  // Trust: say what the relationship is. people.json records a medical-screening partner who is not an employee.
  assert.equal(people.medicalPartner.relationship, "medical-screening-coordination");
  assert.ok(/medical partner/i.test(row("Doctor")) && /not (JVTO )?staff/i.test(row("Doctor")), "Doctor row states the relationship plainly: JVTO's medical partner, not staff");
  assert.ok(/evening before/i.test(row("Where and when")) && /JVTO office/.test(row("Where and when")), "Where and when: the hotel the evening before, the JVTO office for guests outside package hotels");
  for (const vital of workflow.vitalsMentioned) {
    assert.ok(new RegExp(vital.replace("SpO2", "SpO").replace("heart rate", "pulse"), "i").test(row("Checked")), `Checked row must name: ${vital}`);
  }
  assert.ok(/BSrE/.test(row("Result")) && /only that guest/i.test(row("Result")), "Result row: BSrE-signed certificate, and only that guest's climb is cancelled when not cleared");
  assert.ok(/gas masks/i.test(row("Included")), "Included row: gas masks");
}

// Things that must never appear on the homepage.
{
  const banned = [
    [/\b(IDR|USD|Rp)\b|[$]/, "no price: owner decision, mask and screening costs are internal"],
    [/\b(valid for|validity|expires?|expiry|same day)\b/i, "no validity window: no source states one"],
    [/go\/no-go|go-no-go/i, "the SOP adds no pass/fail or go/no-go rule; the physician decides"],
    [/when required|where applicable|if thresholds/i, "no conditional framing: screening is mandatory for every guest"],
    [/Banyuwangi/, "people.json records no Banyuwangi screening location"],
    [/Travel Credit/i, "retired product name"],
    [/checked at (the )?(gate|Paltuding)|gate (checks|verifies)/i, "the guide makes no claim about what the ticket gate verifies"],
    [/SE\.1658/, "SE.1658 reopens the crater; it is a different instrument from SE.35"],
    [/95 ?%|IHS-SOP|SOP/, "SOP ranges and the document number belong on the guide page, not the homepage"],
    [/GPX|9,30 km/i, "route figures are not published"],
  ];
  for (const [pattern, reason] of banned) {
    assert.ok(!pattern.test(text), `ijen-medical: ${reason} (matched ${pattern})`);
  }
}

// The section is a summary: the full process lives on the guide it links to. Keep it short enough to scan.
{
  const total = words(text);
  assert.ok(total <= 170, `ijen-medical is ${total} words; keep it to 170 or fewer`);
}

// Layout (owner instruction 2026-10-14): the title and the lead come first and sit beside the photo; the photo is never
// above the title. The side note is one sourced sentence next to the photo: the workflow records a mobile session at the
// hotel with no clinic visit, so nothing new is claimed.
{
  assert.equal(medical.photoPlacement, "beside-answer", "photoPlacement: heading and lead first, photo beside the lead, never above the heading");
  assert.ok(workflow.screeningLocations.some((l) => /no clinic visit/.test(l)), "the workflow must record 'no clinic visit' for the side note to hold");
  assert.ok(/doctor comes to you/i.test(medical.sideNote) && /no clinic visit/i.test(medical.sideNote), "side note: the doctor comes to you, no clinic visit");
  assert.ok(words(medical.sideNote) <= 20, "the side note is one short sentence");
}

// The link, the anchor and the photo must resolve.
{
  assert.equal(medical.anchorId, "ijen-medical", "anchorId lets jvto-web give the section an id for in-page links and for hasPart in the JSON-LD");
  assert.equal(medical.cta?.href, "/travel-guide/ijen-health-screening", "cta must point at the full guide");
  assert.ok(medical.cta?.label, "cta label is required");
  assert.ok(Array.isArray(medical.photoSlugs) && medical.photoSlugs.length >= 1 && medical.photoSlugs.length <= 2, "one or two photo slugs");
  for (const slug of medical.photoSlugs) assert.ok(inventory.includes(slug), `photo slug ${slug} is not in verify-jvto-assets-inventory.json`);
  // Experience: the photo shows the physician at work (screeningInPractice), and its caption lives only in the inventory.
  const inPractice = people.medicalPartner.evidence.assetSlugs.screeningInPractice;
  for (const slug of medical.photoSlugs) assert.ok(inPractice.includes(slug), `photo ${slug} must be one where the physician is visible (screeningInPractice)`);
  assert.equal(medical.photoCaption, undefined, "the caption is read from the assets inventory by slug; do not copy it here");
}

// One claim, one home: the section owns the Ijen question, so the homepage FAQ must not ask it again.
{
  const faq = home.faq.payload.items;
  assert.ok(!faq.some((item) => /Ijen/i.test(item.question)), "the homepage FAQ must not repeat the Ijen question the ijen-medical section answers");
}

// The schema facts the homepage emits for the screening must not claim more than the prose does.
{
  const app = home.content.payload.pageContent.schemaFacts.healthApp;
  const features = app.featureList.join(" ");
  assert.ok(!/go\/no-go/i.test(features), "healthApp.featureList must not mention go/no-go decisions");
  assert.ok(!/checked at the gate/i.test(features), "healthApp.featureList must not claim a gate check");
}

// llms.txt carries the same facts for crawlers that do not render the page: the requirement and the outcome
// rule come from the workflow file, the status feed is named with its own staleness rule.
{
  const llms = readFileSync(path.join(root, "public/llms.txt"), "utf8");
  assert.ok(llms.includes("## Live Safety Status and Ijen Health Screening"), "llms.txt has no live-status and Ijen screening section");
  assert.ok(llms.includes("/ops/volcanic-status.json"), "llms.txt must point at the volcanic status feed");
  assert.ok(/older than 48 hours/.test(llms), "llms.txt must repeat the feed's 48 hour staleness rule");
  assert.ok(llms.includes(workflow.requirement), "llms.txt must state the screening requirement exactly as the workflow file does");
  assert.ok(llms.includes(workflow.notClearedOutcome), "llms.txt must state the not-cleared outcome from the workflow file");
  assert.ok(llms.includes(workflow.riskBoundary), "llms.txt must state the risk boundary from the workflow file");
}

console.log("home-ijen-medical.test.mjs: all assertions passed");
