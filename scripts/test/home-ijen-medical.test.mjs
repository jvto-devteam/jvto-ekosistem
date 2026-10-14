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
const workflow = readJson("4-operations-core/health-certificate-status/ijen-health-screening-workflow.json");
const inventory = JSON.stringify(readJson(`${core1}/credentials-and-public-evidence/verify-jvto-assets-inventory.json`));

assert.ok(medical, "home source has no ijen-medical section");
const text = JSON.stringify(medical);

// Claims the owner and the sources allow. Each rule below was decided and recorded; see CLAUDE.md data rules
// and state/goals.json (se-35-document-not-chased, vehicle and screening decisions).
{
  assert.ok(/every guest/i.test(text), "the screening is mandatory for every guest; say so");
  assert.ok(text.includes(workflow.requirement.match(/SE\.35[^ ,]*/)[0].replace(/[.]$/, "")), "cite the SE.35 circular by its number");
  assert.ok(!/SE\.1658/.test(text), "SE.1658 reopens the crater; it is a different instrument from SE.35");
  assert.ok(/evening before/i.test(text), "the screening happens at the guest's hotel the evening before the climb");
  assert.ok(/JVTO office/.test(text), "guests on custom accommodation are screened at the JVTO office");
  assert.ok(text.includes(people.medicalPartner.name), `the doctor must be named exactly as people.json: ${people.medicalPartner.name}`);
  assert.ok(/not a guarantee/i.test(text), "state the risk boundary: a pre-hike assessment, not a guarantee");
  assert.ok(/only that guest/i.test(text) || /not the group/i.test(text), "a guest who is not cleared cancels only their own climb");
  assert.ok(/SpO/.test(text) && /blood pressure/i.test(text), "name what is measured");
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
    [/95 ?%|IHS-SOP|SOP/, "SOP ranges and the document number belong on the guide page, not the homepage"],
    [/GPX|9,30 km/i, "route figures are not published"],
  ];
  for (const [pattern, reason] of banned) {
    assert.ok(!pattern.test(text), `ijen-medical: ${reason} (matched ${pattern})`);
  }
}

// Compact: the section is a summary, the full process is on the guide page it links to.
{
  const words = (s) => String(s).split(" ").filter(Boolean).length;
  const total = [medical.heading, medical.body, medical.officeLine, medical.outcomeLine, medical.doctorLine, medical.masksLine, medical.limitLine, medical.cta?.label].reduce((n, s) => n + words(s), 0);
  assert.ok(total <= 115, "ijen-medical is " + total + " words; keep it to 115 or fewer");
}

// The link and the photos must resolve.
{
  assert.equal(medical.cta?.href, "/travel-guide/ijen-health-screening", "cta must point at the full guide");
  assert.ok(medical.cta?.label, "cta label is required");
  assert.ok(Array.isArray(medical.photoSlugs) && medical.photoSlugs.length >= 1 && medical.photoSlugs.length <= 2, "one or two photo slugs");
  for (const slug of medical.photoSlugs) assert.ok(inventory.includes(slug), `photo slug ${slug} is not in verify-jvto-assets-inventory.json`);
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
