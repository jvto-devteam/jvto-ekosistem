import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Search snippets and AI answers quote the page <title> and meta description.
 * Past the limits they are cut mid-sentence. Live pages use meta.description
 * and meta.browserTitle (or meta.title when there is no browserTitle).
 *
 * A description is also stored as identical copies inside the same source
 * (content payload, seo block). If an edit changes one copy and misses another,
 * the page tells two stories, so any string that starts like meta.description
 * but is not equal to it is reported as a stale copy.
 */

const ROOT = process.cwd();
const SOURCE_DIR = "1-knowledge-and-evidence-core";
const MAX_DESCRIPTION = 160;
const MAX_TITLE = 65;
const COPY_PREFIX = 60;

async function listSourceFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listSourceFiles(full)));
    else if (entry.name.endsWith(".source.json")) out.push(full);
  }
  return out;
}

function collectStrings(node, out = []) {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((v) => collectStrings(v, out));
  else if (node && typeof node === "object") Object.values(node).forEach((v) => collectStrings(v, out));
  return out;
}

export function checkMeta(source) {
  const meta = source.meta || source;
  const problems = [];
  const description = meta.description;
  const title = meta.browserTitle || meta.title;
  if (typeof description === "string") {
    if (description.length > MAX_DESCRIPTION) problems.push(`description is ${description.length} chars (max ${MAX_DESCRIPTION})`);
    if (description.length >= COPY_PREFIX) {
      const prefix = description.slice(0, COPY_PREFIX);
      // A lede that is a leading part of the description is intentional; a stale
      // copy shares the opening but then diverges.
      const stale = collectStrings(source).filter(
        (s) => s.startsWith(prefix) && s !== description && !description.startsWith(s)
      );
      if (stale.length) problems.push(`${stale.length} copy(ies) start like meta.description but differ`);
    }
  }
  if (typeof title === "string" && title.length > MAX_TITLE) {
    problems.push(`title is ${title.length} chars (max ${MAX_TITLE})`);
  }
  return problems;
}

// Scenario: an over-long description is reported.
{
  const problems = checkMeta({ meta: { description: "x".repeat(161), title: "ok" } });
  assert.equal(problems.length, 1);
}

// Scenario: a title over the limit is reported, browserTitle wins over title.
{
  assert.equal(checkMeta({ meta: { title: "x".repeat(80), browserTitle: "short" } }).length, 0);
  assert.equal(checkMeta({ meta: { title: "short", browserTitle: "x".repeat(66) } }).length, 1);
}

// Scenario: a half-edited copy of the description is reported as stale.
{
  const base = "Private Bromo, Ijen and Tumpak Sewu tours from Surabaya or Bali with a police-led team.";
  const problems = checkMeta({ meta: { description: base }, content: { seo: base + " Old tail." } });
  assert.equal(problems.length, 1);
  assert.equal(checkMeta({ meta: { description: base }, content: { seo: base } }).length, 0);
}

// Scenario: a lede that is the opening of the description is not a stale copy.
{
  const base = "Private Bromo, Ijen and Tumpak Sewu tours from Surabaya or Bali. Police-led and all-inclusive.";
  const lede = "Private Bromo, Ijen and Tumpak Sewu tours from Surabaya or Bali.";
  assert.equal(checkMeta({ meta: { description: base }, content: { lede: [lede] } }).length, 0);
}

// Scenario: every committed source respects the limits and has no stale copy.
{
  const offenders = [];
  for (const file of await listSourceFiles(path.join(ROOT, SOURCE_DIR))) {
    const source = JSON.parse(await readFile(file, "utf8"));
    for (const problem of checkMeta(source)) offenders.push(`${path.relative(ROOT, file)}: ${problem}`);
  }
  assert.deepEqual(offenders, [], `meta length problems:\n${offenders.join("\n")}`);
}

console.log("meta-length.test.mjs: all assertions passed");
