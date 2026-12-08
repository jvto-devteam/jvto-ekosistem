import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// One field, one place. A page's description lives in meta.description and its summary in meta.summary;
// the renderer derives seo.description and jvto-web falls back to seo/page when payload.frontmatter or
// payload.meta lacks a key (src/lib/ecosystemContent/website.ts). Before 2026-10-11, 49 of 52 sources
// stored the same sentence two or three times, so every edit had to be made in all copies and Tina
// editors changed one and left the others. seo.description is now an OVERRIDE and may only exist when
// it says something different.
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".source.json")) files.push(full);
  }
};
walk(path.join(root, "1-knowledge-and-evidence-core"));
// 49 since 2026-12-08: two travel guides were merged (audit-pack-2026-12-08-owner-choices).
assert.ok(files.length >= 49, `expected the CMS sources, found ${files.length}: the guard would pass vacuously`);

const problems = [];
for (const file of files) {
  const s = JSON.parse(readFileSync(file, "utf8"));
  const rel = path.relative(root, file);
  const payload = s.content?.payload;
  const same = (copy, canon) => typeof copy === "string" && typeof canon === "string" && copy === canon;
  if (same(s.seo?.description, s.meta?.description)) problems.push(`${rel}: seo.description repeats meta.description (delete it; it is derived)`);
  for (const holder of ["frontmatter", "meta"]) {
    if (same(payload?.[holder]?.description, s.meta?.description)) problems.push(`${rel}: payload.${holder}.description repeats meta.description`);
    if (same(payload?.[holder]?.summary, s.meta?.summary)) problems.push(`${rel}: payload.${holder}.summary repeats meta.summary`);
  }
  if (same(payload?.description, s.meta?.description)) problems.push(`${rel}: payload.description repeats meta.description`);
  if (same(payload?.frontmatter?.answerFirst, s.meta?.answerFirst)) problems.push(`${rel}: payload.frontmatter.answerFirst repeats meta.answerFirst`);
}
assert.deepEqual(problems, [], `derivable copies stored in sources:\n${problems.join("\n")}`);

console.log("no-duplicate-source-strings.test.mjs: all assertions passed");
