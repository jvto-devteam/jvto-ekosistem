import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { reconcile } from "../lib/reconcile-facts.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// 1. The real ekosistem: no registered fact may be stated differently anywhere in hand-authored data.
{
  const result = reconcile({ root: repo, webRoot: null });
  assert.ok(result.facts >= 9, "registry lost facts");
  assert.ok(result.scanned > 100, `scan found only ${result.scanned} files: the check would pass vacuously`);
  assert.deepEqual(result.unresolved, [], `canonical homes missing: ${JSON.stringify(result.unresolved)}`);
  assert.deepEqual(
    result.conflicts.map((c) => `${c.id} ${c.found} != ${c.canonical} at ${c.where}`),
    [],
    "a registered fact is stated with a different value (see scripts/reconcile-facts.mjs)",
  );
}

// 2. The detector itself: a wrong copy is found, a right copy is not, a vanished canonical home is reported.
{
  const make = (copyText, canonicalValue) => {
    const root = mkdtempSync(path.join(os.tmpdir(), "reconcile-"));
    const reg = path.join(root, "1-knowledge-and-evidence-core/fact-review-and-ownership");
    mkdirSync(reg, { recursive: true });
    writeFileSync(
      path.join(reg, "fact-registry.json"),
      JSON.stringify({
        facts: [
          {
            id: "elevation.demo",
            tier: 2,
            canonical: { file: "1-knowledge-and-evidence-core/demo.json", path: "label", number: true },
            patterns: ["Demo[^.]{0,20}?([0-9],[0-9]{3})\\s?m"],
          },
        ],
      }),
    );
    if (canonicalValue) writeFileSync(path.join(root, "1-knowledge-and-evidence-core/demo.json"), JSON.stringify({ label: canonicalValue }));
    writeFileSync(path.join(root, "1-knowledge-and-evidence-core/copy.json"), JSON.stringify({ text: copyText }));
    return root;
  };
  const wrong = reconcile({ root: make("Mount Demo stands at 2,769 m", "2,386 m"), webRoot: null });
  assert.equal(wrong.conflicts.length, 1);
  assert.equal(wrong.conflicts[0].found, 2769);
  assert.equal(wrong.conflicts[0].canonical, 2386);
  assert.equal(reconcile({ root: make("Mount Demo stands at 2,386 m", "2,386 m"), webRoot: null }).conflicts.length, 0);
  assert.equal(reconcile({ root: make("Mount Demo stands at 2,386 m", null), webRoot: null }).unresolved.length, 1);
}

console.log("facts-reconcile.test.mjs: all assertions passed");
