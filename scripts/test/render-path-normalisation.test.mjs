import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * A render run on Windows once wrote backslash-separated paths into
 * source-output-map.json (102 entries), so the committed file differed from
 * what Linux CI produces. Every path in the map must use forward slashes.
 */

const map = JSON.parse(
  await readFile(path.join(process.cwd(), "5-experience-engine/manifests/source-output-map.json"), "utf8")
);

// Scenario: the map has entries to check.
assert.ok(Array.isArray(map.mappings) && map.mappings.length > 0, "source-output-map has no mappings");

// Scenario: no source or output path contains a backslash.
{
  const offenders = [];
  for (const mapping of map.mappings) {
    for (const value of [mapping.source, ...mapping.outputs]) {
      if (value.includes("\\")) offenders.push(value);
    }
  }
  assert.deepEqual(offenders, [], `backslash paths in source-output-map: ${offenders.slice(0, 3).join(", ")}`);
}

console.log("render-path-normalisation.test.mjs: all assertions passed");
