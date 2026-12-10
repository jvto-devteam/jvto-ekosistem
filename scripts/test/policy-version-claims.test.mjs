import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "1-knowledge-and-evidence-core/policies");
const source = (name) => JSON.parse(readFileSync(path.join(dir, `${name}.source.json`), "utf8"));

const collect = (o, key, out = []) => {
  if (!o || typeof o !== "object") return out;
  for (const [k, v] of Object.entries(o)) {
    if (k === key && typeof v === "string") out.push(v);
    else collect(v, key, out);
  }
  return out;
};

// The three binding policies (booking-payment-cancellation, inclusions-exclusions, privacy)
// carry one uniform stamp, "Version: 2026-12-10 (v5.1)" (owner decision 2026-12-10). The image
// licence is a separate instrument with its own "Version 1" and must not borrow the policy version.
// A page may state a version in its answerFirst only when its own body_md carries that stamp.
const STAMP = /\*\*Version:\*\* 2026-12-10 \(v5\.1\)/;
const BINDING = ["booking-payment-cancellation", "inclusions-exclusions", "privacy"];

{
  for (const name of BINDING) {
    const bodies = collect(source(name), "body_md");
    assert.equal(bodies.filter((b) => STAMP.test(b)).length, 1, `${name}: body_md must carry exactly one "Version: 2026-12-10 (v5.1)" stamp`);
    assert.ok(!bodies.some((b) => /2026-01-17|\(v5\)/.test(b)), `${name}: body_md still carries the retired v5 / 2026-01-17 stamp`);
  }
}

{
  for (const name of [...BINDING, "index"]) {
    const copies = collect(source(name), "answerFirst");
    assert.ok(copies.length > 0, `${name}: no answerFirst found`);
    for (const text of copies) {
      assert.ok(!/version 5,|version 5 of|2026-01-17/i.test(text), `${name}: answerFirst still states the retired version 5 / 2026-01-17`);
      if (/version 5\.1|2026-12-10/i.test(text) && name === "index") {
        assert.ok(/All three policies are version 5\.1, dated 2026-12-10/.test(text), "policies/index: a version claim must cover the three stamped policies");
      } else if (/version 5\.1|2026-12-10/i.test(text)) {
        assert.ok(collect(source(name), "body_md").some((b) => STAMP.test(b)), `${name}: answerFirst states v5.1 but body_md carries no stamp`);
      }
    }
  }
}

{
  const hub = JSON.stringify(source("index"));
  assert.ok(!/all four are version 5/i.test(hub), "policies/index: 'All four are version 5' is not supported by all four documents");
  const licence = JSON.stringify(source("image-license"));
  assert.ok(!/v5\.1|version 5/i.test(licence), "image-license is its own instrument (Version 1) and must not carry the policy version");
  assert.ok(/Version 1 of this image licence/.test(licence), "image-license: its own 'Version 1' line is missing");
}

console.log("policy-version-claims.test.mjs: all assertions passed");
