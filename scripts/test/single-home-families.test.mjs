import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { baselinePath, findAllViolations, loadSources } from "../check-single-home.mjs";

// One fact, one home, for every family that has pages of its own. Each family has a baseline that may
// only shrink: a new overlap fails here; an overlap that is gone must be removed from its baseline.
// /policy keeps its baseline on purpose (decision policy-pages-source-copies-are-intentional); the
// travel-guide family has its own test with a seeded defect check (travel-guide-single-home.test.mjs).
const FAMILIES = ["why-jvto", "verify-jvto", "blog", "policies", "markets", "destinations", "contact", "isic", "tours", "home"];

for (const family of FAMILIES) {
  const found = findAllViolations(loadSources(family));
  const file = baselinePath(family);
  const known = new Set(existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).keys : []);
  const fresh = found.filter((g) => !known.has(g.key));
  assert.deepEqual(
    fresh.map((g) => `${g.key} ${g.where.join(" | ")}`),
    [],
    `[${family}] new overlap between pages: give the topic one home and link to it from the other page`,
  );
  const stale = [...known].filter((k) => !found.some((g) => g.key === k));
  assert.deepEqual(
    stale,
    [],
    `[${family}] these overlaps are gone: run node scripts/check-single-home.mjs --family=${family} --write-baseline`,
  );
}

console.log("single-home-families.test.mjs: all assertions passed");
