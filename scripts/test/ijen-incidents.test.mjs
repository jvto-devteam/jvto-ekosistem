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

// the guide blog states totals in words; they must equal the register
{
  const words = { 5: "five", 7: "seven" };
  const blog = fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/blog/kawah-ijen-guide.source.json"), "utf8");
  assert.ok(blog.includes(`at least ${words[reg.summary.reported_deaths]} reported deaths between 2015 and 2024, ${words[reg.summary.reported_medical]} of them medical`), "blog total must match register");
  assert.ok(blog.includes(`Of the ${words[reg.summary.reported_deaths]} deaths reported on this hike between 2015 and 2024, ${words[reg.summary.reported_medical]} were medical`), "blog list intro must match register");
}

console.log("ijen-incidents.test.mjs: all assertions passed");
