import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// R5 (strategy report, "Aturan CI paritas DOM <-> markup"): the Ijen health-certificate rule is a
// safety claim, so its wording may not hedge and may not invent a validity window. No source in this
// repo states how long a surat keterangan sehat stays valid; a test keeps that null from turning into
// a number on the page. Phrase bans are scoped to the Ijen/permit surfaces only.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const SURFACES = [
  "1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json",
  "1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json",
  "1-knowledge-and-evidence-core/destination-knowledge/safety-permit-matrix.json",
  "1-knowledge-and-evidence-core/policies/legislation.json",
];

const BANNED = [
  { re: /\bwhen required\b/i, why: "hedges a mandatory requirement" },
  { re: /\bwhere applicable\b/i, why: "hedges a mandatory requirement" },
  { re: /\bif thresholds apply\b/i, why: "hedges a mandatory requirement" },
  {
    re: /(?:surat keterangan sehat|health certificate)[^.]{0,120}?\b(?:valid|berlaku)\b[^.]{0,40}?\d+\s*(?:day|days|hari|month|months|bulan)/i,
    why: "states a certificate validity window no source supports",
  },
];

let failures = 0;
for (const rel of SURFACES) {
  const text = read(rel);
  for (const { re, why } of BANNED) {
    const hit = re.exec(text);
    if (hit) {
      failures++;
      const line = text.slice(0, hit.index).split("\n").length;
      console.log(`FAIL ${rel}:${line} "${hit[0].slice(0, 90)}" — ${why}`);
    }
  }
}

// The matrix must keep the validity window null: a filled window would be a claim, not a slot.
const matrix = JSON.parse(read("1-knowledge-and-evidence-core/destination-knowledge/safety-permit-matrix.json"));
const ijen = matrix.destinations?.["ijen-crater"];
assert.ok(ijen, "ijen-crater must exist in the safety/permit matrix");
const health = ijen.requirements.find((r) => r.key === "health-certificate");
assert.ok(health, "ijen-crater must carry the health-certificate requirement");
assert.equal(health.validityWindow, null, "health-certificate validityWindow must stay null (no source states one)");
assert.equal(health.conditional, false, "the Ijen health certificate applies to every guest, not conditionally");
assert.equal(health.appliesTo, "every-guest");

assert.equal(failures, 0, `${failures} banned YMYL phrase(s) in the Ijen surfaces`);
console.log("ymyl-language.test.mjs: all assertions passed");
