#!/usr/bin/env node
/**
 * legal-page-content-keys.test.mjs
 *
 * jvto-web's /verify-jvto/legal reads pageContent.medicalIntroBefore/After and
 * pageContent.forensicIntroBefore/After (a link sits between the halves). The
 * source used to carry one whole string under medicalIntro / forensicIntro, which
 * nothing reads, so edits there never reached the page. This test pins the four
 * split keys in both the source and the rendered output, and proves the split
 * loses no text.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const SOURCE = "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/legal.source.json";
const OUTPUT = "5-experience-engine/public-website/pages/verify-jvto__legal.website-output.json";

const find = (node, key) => {
  if (node && typeof node === "object") {
    if (Object.hasOwn(node, key) && node[key] && typeof node[key] === "object" && "medicalOfficer" in node[key]) return node[key];
    for (const v of Object.values(node)) {
      const hit = find(v, key);
      if (hit) return hit;
    }
  }
  return null;
};

const source = find(JSON.parse(readFileSync(SOURCE, "utf8")), "pageContent");
const output = JSON.parse(readFileSync(OUTPUT, "utf8")).page.content.payload.pageContent;

for (const [label, pc] of [["source", source], ["output", output]]) {
  assert.ok(pc, `${label}: pageContent not found`);
  for (const k of ["medicalIntroBefore", "medicalIntroAfter", "forensicIntroBefore", "forensicIntroAfter"]) {
    assert.equal(typeof pc[k], "string", `${label}: ${k} missing`);
  }
  for (const k of ["medicalIntro", "forensicIntro"]) {
    assert.ok(!(k in pc), `${label}: unread key ${k} must not exist`);
  }
}

{
  const pc = source;
  assert.equal(
    pc.medicalIntroBefore + "surat sehat" + pc.medicalIntroAfter,
    "Because a health certificate is mandatory for every Ijen guest (BBKSDA SE.35/K2/BIDTEK.1/KSA/1/2024), JVTO coordinates the health-screening workflow with a named, licensed physician — not an in-house printout. The doctor behind every surat sehat is individually auditable.",
  );
  assert.ok(pc.medicalIntroBefore.endsWith("every "));
  assert.ok(pc.medicalIntroAfter.startsWith(" is "));
}

{
  const pc = source;
  assert.equal(
    pc.forensicIntroBefore + "public/llms.txt" + pc.forensicIntroAfter,
    "The source document for each credential is published with a SHA-256 hash in public/llms.txt on our website. A SHA-256 hash is a cryptographic fingerprint: if a single character of a document changes, the hash changes completely. You can compute the hash of any document we send you and confirm it matches — proof the file has not been altered, without us having to release the original.",
  );
}

{
  for (const k of ["medicalIntroBefore", "medicalIntroAfter", "forensicIntroBefore", "forensicIntroAfter"]) {
    assert.equal(output[k], source[k], `output ${k} must equal source`);
  }
}

console.log("legal-page-content-keys.test.mjs: all assertions passed");
