import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "1-knowledge-and-evidence-core/policies");
const source = (name) => JSON.parse(readFileSync(path.join(dir, `${name}.source.json`), "utf8"));

// A policy page may state "version 5, dated 2026-01-17" only when its own document
// carries that stamp. The evidence is the source's content.payload.body_md: privacy and
// inclusions-exclusions say "Version: 2026-01-17 (v5)"; index and booking-payment-cancellation
// say nothing, and the hub's answerFirst used to claim "All four are version 5, dated 2026-01-17".
const STAMP = /\*\*Version:\*\* 2026-01-17 \(v5\)/;

{
  for (const name of ["booking-payment-cancellation", "inclusions-exclusions", "privacy", "index"]) {
    const stamped = STAMP.test(source(name)?.content?.payload?.body_md ?? "");
    const copies = [];
    const walk = (o) => {
      if (!o || typeof o !== "object") return;
      for (const [k, v] of Object.entries(o)) {
        if (k === "answerFirst" && typeof v === "string") copies.push(v);
        else walk(v);
      }
    };
    walk(source(name));
    assert.ok(copies.length > 0, `${name}: no answerFirst found`);
    for (const text of copies) {
      if (/version 5|2026-01-17/i.test(text)) {
        if (name === "index") {
          // The hub speaks about other documents, so it may state the stamp only for the two that carry it.
          assert.ok(
            /privacy and inclusions-exclusions policies are version 5, dated 2026-01-17/.test(text),
            "policies/index: a version claim must name the privacy and inclusions-exclusions policies, the only stamped documents",
          );
        } else {
          assert.ok(stamped, `${name}: answerFirst states version 5 / 2026-01-17 but ${name} body_md carries no such stamp`);
        }
      }
    }
  }
}

{
  const hub = JSON.stringify(source("index"));
  assert.ok(!/all four are version 5/i.test(hub), "policies/index: 'All four are version 5' is not supported by all four documents");
}

console.log("policy-version-claims.test.mjs: all assertions passed");
