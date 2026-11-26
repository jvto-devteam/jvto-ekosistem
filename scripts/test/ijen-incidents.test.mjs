import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/destination-knowledge/ijen-incidents.json"), "utf8"));

// every case is dated, categorised and linked to a press URL
{
  const ids = new Set();
  for (const c of reg.cases) {
    assert.match(c.incident_date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(["medical", "fall"].includes(c.category), c.id);
    assert.match(c.url, /^https:\/\//);
    assert.ok(c.verification, c.id);
    assert.ok(!ids.has(c.id), `duplicate id ${c.id}`);
    ids.add(c.id);
  }
}

// published totals are derived from the cases, never typed by hand
{
  const verified = reg.cases.filter((c) => c.verification.startsWith("article text read"));
  assert.equal(reg.summary.reported_deaths, reg.cases.length);
  assert.equal(reg.summary.verified_deaths, verified.length);
  assert.equal(reg.summary.reported_medical, reg.cases.filter((c) => c.category === "medical").length);
  assert.equal(reg.summary.reported_falls, reg.cases.filter((c) => c.category === "fall").length);
  assert.equal(reg.summary.reported_medical + reg.summary.reported_falls, reg.summary.reported_deaths);
}

// trust claim E015 quotes the register's numbers
{
  const trust = fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/credentials-and-public-evidence/trust-claims.json"), "utf8");
  assert.ok(trust.includes(`${reg.summary.reported_deaths} reported deaths on the Kawah Ijen trail`), "E015 must match register total");
}

// the totals stated in words must equal the register: the Ijen pillar's answer block and the dated list on the
// health-screening guide (both took these sentences over from the Kawah Ijen guide post, consolidated 2026-11-26)
{
  const words = { 2: "two", 5: "five", 7: "seven" };
  const [total, medical, falls] = [reg.summary.reported_deaths, reg.summary.reported_medical, reg.summary.reported_falls].map((n) => words[n]);
  const pillar = JSON.parse(fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json"), "utf8"));
  const block = (pillar.answerBlocks ?? []).find((b) => b.id === "is-ijen-dangerous");
  assert.ok(block, "pillar answer block is-ijen-dangerous exists");
  assert.ok(block.answer.includes(`at least ${total} reported deaths between 2015 and 2024, ${medical} of them medical and ${falls} of them falls`), "pillar total must match register");
  const guide = fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json"), "utf8");
  assert.ok(guide.includes(`Of the ${total} deaths reported on this hike between 2015 and 2024, ${medical} were medical and ${falls} were falls`), "guide list intro must match register");
  for (const c of reg.cases) assert.ok(guide.includes(c.url), `health-screening guide lists ${c.id}`);
}

console.log("ijen-incidents.test.mjs: all assertions passed");
