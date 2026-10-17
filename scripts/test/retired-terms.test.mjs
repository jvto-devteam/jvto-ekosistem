import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * The credit product is "Lifetime Package Credit". "Travel Credit" and
 * "Lifetime Travel Credit" are retired (CLAUDE.md, Data rules). A retired name
 * is fine inside a record of what was replaced; it is a regression only when a
 * source asserts it as the current name.
 */

const ROOT = process.cwd();
const SOURCE_DIRS = ["1-knowledge-and-evidence-core"];
// "The framing principle" and "let the named moments" are editorial instructions to a writer that once shipped as
// reader-facing text on /why-jvto/our-team.
const RETIRED_TERMS = ["Travel Credit", "JVTO ops team", "The framing principle", "let the named moments"];
const HISTORICAL_FIELDS = new Set(["superseded_unit", "superseded_number", "superseded_by", "previous_value"]);

async function listSourceFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listSourceFiles(full)));
    else if (entry.name.endsWith(".source.json")) out.push(full);
  }
  return out;
}

function findCurrentAssertions(node, keyPath, key, hits) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => findCurrentAssertions(v, `${keyPath}[${i}]`, key, hits));
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) findCurrentAssertions(v, `${keyPath}.${k}`, k, hits);
  } else if (typeof node === "string" && !HISTORICAL_FIELDS.has(key)) {
    for (const term of RETIRED_TERMS) {
      if (node.includes(term)) hits.push(`${term} at ${keyPath}`);
    }
  }
  return hits;
}

// Scenario: the checker catches a present-tense retired name.
{
  const planted = { policy: { text: "payments are converted into Lifetime Travel Credit." } };
  assert.equal(findCurrentAssertions(planted, "$", null, []).length, 1);
}

// Scenario: the same name inside a historical field is a record, not a claim.
{
  const planted = { superseded_by: "Travel Credit" };
  assert.deepEqual(findCurrentAssertions(planted, "$", null, []), []);
}

// Scenario: no committed source asserts a retired credit name.
{
  const hits = [];
  for (const dir of SOURCE_DIRS) {
    for (const file of await listSourceFiles(path.join(ROOT, dir))) {
      const json = JSON.parse(await readFile(file, "utf8"));
      for (const hit of findCurrentAssertions(json, "$", null, [])) {
        hits.push(`${path.relative(ROOT, file)}: ${hit}`);
      }
    }
  }
  assert.deepEqual(hits, [], `retired term asserted as current: ${hits.join("; ")}`);
}

console.log("retired-terms.test.mjs: all assertions passed");
